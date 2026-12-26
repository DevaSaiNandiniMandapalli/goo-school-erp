import { useMemo, useState } from "react";
import { CalendarDays, Plus, Trash2, Save } from "lucide-react";
import { useStore, type SlotRec } from "@/lib/store";
import { toast } from "@/components/toast";
import { PageHeader, Select, Modal, Field, PrimaryBtn, GhostBtn, inputCls } from "@/components/crud";
import { cn } from "@/lib/utils";

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const PERIODS = [1, 2, 3, 4, 5, 6];

export default function Timetable() {
  const { db, update, user } = useStore();
  const canEdit = user?.role === "Super Admin" || user?.role === "School Admin" || user?.role === "Principal" || user?.role === "Teacher";
  const [view, setView] = useState<"class" | "teacher">(user?.role === "Teacher" ? "teacher" : "class");
  const [classId, setClassId] = useState(db.classes[0]?.id ?? "");
  const [teacherId, setTeacherId] = useState(db.staff[0]?.id ?? "");
  const [slot, setSlot] = useState<{ day: string; period: number; subject: string; teacherId: string; id?: string } | null>(null);

  const cls = db.classes.find((c) => c.id === classId);
  const grid = useMemo(() => {
    const map = new Map<string, SlotRec>();
    for (const s of db.timetable) if (s.classId === classId) map.set(s.day + s.period, s);
    return map;
  }, [db.timetable, classId]);

  const teacherSlots = useMemo(() => db.timetable.filter((s) => s.teacherId === teacherId), [db.timetable, teacherId]);

  function saveSlot() {
    if (!slot || !cls) return;
    if (!slot.subject) { toast("error", "Pick a subject for this period."); return; }
    update((d) => {
      d.timetable = d.timetable.filter((s) => !(s.classId === classId && s.day === slot.day && s.period === slot.period));
      d.timetable.push({ id: "sl" + Date.now().toString(36), classId, day: slot.day, period: slot.period, subject: slot.subject, teacherId: slot.teacherId });
    }, { type: "timetable", message: `Timetable updated: ${cls.name} ${cls.section} — ${slot.day} P${slot.period} ${slot.subject}` });
    toast("success", `${slot.day} period ${slot.period} set to ${slot.subject}.`);
    setSlot(null);
  }

  function removeSlot(day: string, period: number) {
    if (!cls) return;
    update((d) => { d.timetable = d.timetable.filter((s) => !(s.classId === classId && s.day === day && s.period === period)); },
      { type: "timetable", message: `Timetable slot cleared: ${cls.name} ${cls.section} — ${day} P${period}` });
    toast("success", "Slot cleared.");
    setSlot(null);
  }

  const staffFor = (subject: string) => db.staff.find((s) => s.subjects.includes(subject)) ?? db.staff[0];

  return (
    <div>
      <PageHeader icon={CalendarDays} title="Timetable" subtitle="Class and teacher schedules" />

      <div className="mb-5 flex flex-wrap items-center gap-3 animate-fade-up">
        <div className="flex rounded-xl border border-line bg-surface-2/70 p-1">
          {(["class", "teacher"] as const).map((v) => (
            <button key={v} onClick={() => setView(v)}
              className={cn("rounded-lg px-4 py-1.5 text-xs font-bold capitalize transition-all", view === v ? "bg-brand text-white glow-red-sm" : "text-muted hover:text-foreground")}>
              {v} view
            </button>
          ))}
        </div>
        {view === "class" ? (
          <Select label="Class" value={classId} onChange={setClassId} options={db.classes.map((c) => ({ value: c.id, label: c.name + " " + c.section }))} />
        ) : (
          <Select label="Teacher" value={teacherId} onChange={setTeacherId} options={db.staff.map((s) => ({ value: s.id, label: s.name }))} />
        )}
        {canEdit && view === "class" && <p className="text-xs text-muted">Click any cell to set or clear a period.</p>}
      </div>

      {view === "class" ? (
        <div className="card overflow-x-auto p-4 animate-fade-up">
          <table className="w-full min-w-[760px] border-collapse text-sm">
            <thead>
              <tr>
                <th className="w-20 px-2 py-2 text-left text-xs font-bold uppercase text-muted">Period</th>
                {DAYS.map((d) => <th key={d} className="px-2 py-2 text-xs font-bold uppercase text-muted">{d.slice(0, 3)}</th>)}
              </tr>
            </thead>
            <tbody>
              {PERIODS.map((p) => (
                <tr key={p}>
                  <td className="px-2 py-1.5 text-xs font-bold text-muted">P{p}</td>
                  {DAYS.map((d) => {
                    const s = grid.get(d + p);
                    const teacher = s ? db.staff.find((t) => t.id === s.teacherId) : null;
                    return (
                      <td key={d} className="px-1 py-1.5">
                        <button
                          onClick={() => canEdit && setSlot({ day: d, period: p, subject: s?.subject ?? cls?.subjects[0] ?? "", teacherId: s?.teacherId ?? staffFor(s?.subject ?? cls?.subjects[0] ?? "").id, id: s?.id })}
                          disabled={!canEdit}
                          className={cn(
                            "w-full rounded-lg border px-2 py-2 text-left transition-all",
                            s ? "border-brand/25 bg-brand/8 hover:border-brand/50" : "border-dashed border-line hover:border-brand/40",
                            !canEdit && "cursor-default",
                          )}>
                          {s ? (
                            <>
                              <span className="block truncate text-xs font-bold text-foreground">{s.subject}</span>
                              <span className="block truncate text-[10px] text-muted">{teacher?.name.split(" ")[0] ?? "—"}</span>
                            </>
                          ) : <span className="block text-center text-[10px] text-muted/60">— free —</span>}
                        </button>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3 animate-fade-up">
          {DAYS.map((d) => {
            const daySlots = teacherSlots.filter((s) => s.day === d).sort((a, b) => a.period - b.period);
            return (
              <div key={d} className="card p-5">
                <h3 className="font-display text-sm font-bold text-white">{d}</h3>
                <ul className="mt-3 space-y-2">
                  {daySlots.length === 0 && <p className="text-xs text-muted">No classes scheduled.</p>}
                  {daySlots.map((s) => {
                    const c = db.classes.find((x) => x.id === s.classId);
                    return (
                      <li key={s.id} className="flex items-center justify-between rounded-lg border border-line bg-surface-2/40 px-3 py-2">
                        <span><span className="block text-xs font-bold text-foreground">P{s.period} · {s.subject}</span>
                          <span className="block text-[10px] text-muted">{c?.name} {c?.section}</span></span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </div>
      )}

      <Modal open={!!slot} onClose={() => setSlot(null)} title={slot ? `${slot.day} — Period ${slot.period}` : ""}>
        {slot && cls && (
          <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); saveSlot(); }}>
            <Field label="Subject">
              <Select label="Subject" value={slot.subject}
                onChange={(v) => setSlot({ ...slot, subject: v, teacherId: staffFor(v).id })}
                options={cls.subjects.map((s) => ({ value: s, label: s }))} />
            </Field>
            <Field label="Teacher">
              <Select label="Teacher" value={slot.teacherId} onChange={(v) => setSlot({ ...slot, teacherId: v })}
                options={db.staff.map((s) => ({ value: s.id, label: s.name + " · " + s.department }))} />
            </Field>
            <div className="flex justify-between gap-3 pt-2">
              {slot.id ? <button type="button" onClick={() => removeSlot(slot.day, slot.period)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-danger/40 px-4 py-2.5 text-sm font-semibold text-danger transition-all hover:bg-danger/10">
                <Trash2 className="h-4 w-4" /> Clear slot
              </button> : <span />}
              <span className="flex gap-3">
                <GhostBtn onClick={() => setSlot(null)}>Cancel</GhostBtn>
                <PrimaryBtn type="submit"><Save className="h-4 w-4" /> Save</PrimaryBtn>
              </span>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}