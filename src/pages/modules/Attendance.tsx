import { useMemo, useState } from "react";
import { ClipboardCheck, Check, X, Clock, Save, CalendarDays } from "lucide-react";
import { useStore } from "@/lib/store";
import { toast } from "@/components/toast";
import { PageHeader, Select, StatusChip } from "@/components/crud";
import { cn, todayISO, formatDate } from "@/lib/utils";

type AttStatus = "Present" | "Absent" | "Late";

export default function Attendance() {
  const { db, update, user } = useStore();
  const [classId, setClassId] = useState(db.classes[0]?.id ?? "");
  const [date, setDate] = useState(todayISO());
  const [draft, setDraft] = useState<Record<string, AttStatus>>({});
  const [dirty, setDirty] = useState(false);

  const students = useMemo(() => db.students.filter((s) => s.classId === classId && s.status === "Active").sort((a, b) => a.rollNo - b.rollNo), [db.students, classId]);

  const existing = useMemo(() => {
    const map: Record<string, AttStatus> = {};
    for (const a of db.attendance) if (a.classId === classId && a.date === date) map[a.studentId] = a.status;
    return map;
  }, [db.attendance, classId, date]);

  const current = useMemo(() => {
    const out: Record<string, AttStatus> = {};
    for (const s of students) out[s.id] = draft[s.id] ?? existing[s.id] ?? "Present";
    return out;
  }, [students, draft, existing]);

  const cls = db.classes.find((c) => c.id === classId);

  // class summary for selected date
  const summary = useMemo(() => {
    const recs = db.attendance.filter((a) => a.classId === classId && a.date === date);
    const present = recs.filter((a) => a.status === "Present").length;
    const late = recs.filter((a) => a.status === "Late").length;
    return { total: recs.length, present, absent: recs.length - present - late, late, pct: recs.length ? Math.round((present / recs.length) * 100) : 0, saved: recs.length > 0 };
  }, [db.attendance, classId, date]);

  // recent absences across school
  const absences = useMemo(() =>
    db.attendance.filter((a) => a.status === "Absent").sort((a, b) => b.date.localeCompare(a.date)).slice(0, 8)
      .map((a) => ({ ...a, student: db.students.find((s) => s.id === a.studentId) })),
  [db.attendance, db.students]);

  function setAll(v: AttStatus) {
    const next: Record<string, AttStatus> = {};
    for (const s of students) next[s.id] = v;
    setDraft(next); setDirty(true);
  }

  function save() {
    if (!cls) return;
    if (students.length === 0) { toast("error", "This class has no active students."); return; }
    const entries = students.map((s) => ({ studentId: s.id, status: current[s.id] }));
    update((d) => {
      d.attendance = d.attendance.filter((a) => !(a.classId === classId && a.date === date));
      for (const e of entries) d.attendance.push({ id: "att" + Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-4), date, classId, studentId: e.studentId, status: e.status });
    }, { type: "attendance", message: `Attendance marked for ${cls.name} ${cls.section} — ${summary2(entries)} on ${date}` });
    setDraft({}); setDirty(false);
    toast("success", `Attendance saved for ${cls.name} ${cls.section}.`);
  }

  function summary2(entries: Array<{ status: AttStatus }>) {
    const p = entries.filter((e) => e.status === "Present").length;
    return p + "/" + entries.length + " present";
  }

  return (
    <div>
      <PageHeader icon={ClipboardCheck} title="Attendance" subtitle="Daily attendance, absent records and summaries" />

      <div className="mb-5 flex flex-wrap items-center gap-3 animate-fade-up">
        <Select label="Class" value={classId} onChange={(v) => { setClassId(v); setDraft({}); setDirty(false); }} options={db.classes.map((c) => ({ value: c.id, label: c.name + " " + c.section }))} />
        <input type="date" value={date} onChange={(e) => { setDate(e.target.value); setDraft({}); setDirty(false); }} aria-label="Date"
          className="rounded-xl border border-line bg-surface-2/60 px-3 py-2 text-sm text-foreground focus:border-brand/50 focus:outline-none focus:ring-2 focus:ring-brand/20" />
        <div className="flex-1" />
        <button onClick={() => setAll("Present")} className="rounded-xl border border-line bg-surface px-3.5 py-2 text-xs font-semibold text-emerald-400 transition-all hover:border-emerald-500/40">All Present</button>
        <button onClick={save} disabled={!dirty}
          className="inline-flex items-center gap-2 rounded-xl bg-brand px-4 py-2 text-sm font-bold text-white glow-red-sm transition-all hover:bg-brand-strong active:scale-[0.98] disabled:opacity-50">
          <Save className="h-4 w-4" /> Save Attendance
        </button>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.6fr_1fr]">
        <div className="card p-5 animate-fade-up">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-base font-bold text-white">{cls?.name} {cls?.section} — {formatDate(date)}</h2>
            {summary.saved && !dirty && <StatusChip status="Saved" />}
            {dirty && <span className="rounded-full bg-amber-500/10 px-2.5 py-0.5 text-[11px] font-bold text-amber-400 ring-1 ring-amber-500/25">Unsaved changes</span>}
          </div>
          <ul className="divide-y divide-line/60">
            {students.map((s) => {
              const st = current[s.id];
              return (
                <li key={s.id} className="flex flex-wrap items-center gap-3 py-2.5">
                  <span className="w-8 text-xs font-bold text-muted">#{s.rollNo}</span>
                  <span className="min-w-0 flex-1 truncate text-sm font-medium text-foreground">{s.name}</span>
                  <span className="flex gap-1.5">
                    {([["Present", Check, "hover:bg-emerald-500/15"], ["Absent", X, "hover:bg-danger/15"], ["Late", Clock, "hover:bg-amber-500/15"]] as const).map(([label, Icon]) => (
                      <button key={label} onClick={() => { setDraft({ ...draft, [s.id]: label as AttStatus }); setDirty(true); }}
                        aria-label={s.name + " " + label}
                        className={cn(
                          "flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-bold transition-all",
                          st === label
                            ? label === "Present" ? "border-emerald-500/50 bg-emerald-500/15 text-emerald-400"
                              : label === "Absent" ? "border-danger/50 bg-danger/15 text-danger"
                              : "border-amber-500/50 bg-amber-500/15 text-amber-400"
                            : "border-line text-muted hover:text-foreground",
                        )}>
                        <Icon className="h-3 w-3" /> {label}
                      </button>
                    ))}
                  </span>
                </li>
              );
            })}
            {students.length === 0 && <p className="py-8 text-center text-sm text-muted">No active students in this class.</p>}
          </ul>
        </div>

        <div className="space-y-4">
          <div className="card p-5 animate-fade-up" style={{ animationDelay: "100ms" }}>
            <h2 className="flex items-center gap-2.5 font-display text-base font-bold text-white">
              <CalendarDays className="h-4 w-4 text-brand-strong" /> Summary — {formatDate(date)}
            </h2>
            <div className="mt-4 grid grid-cols-2 gap-3">
              {[
                { l: "Present", v: summary.present, tone: "text-emerald-400" },
                { l: "Absent", v: summary.absent, tone: "text-danger" },
                { l: "Late", v: summary.late, tone: "text-amber-400" },
                { l: "Rate", v: summary.pct + "%", tone: "text-foreground" },
              ].map((r) => (
                <div key={r.l} className="rounded-xl border border-line bg-surface-2/40 px-4 py-3">
                  <p className={cn("font-display text-xl font-bold", r.tone)}>{r.v}</p>
                  <p className="text-xs text-muted">{r.l}</p>
                </div>
              ))}
            </div>
            {!summary.saved && <p className="mt-3 text-xs text-muted">No attendance recorded for this date yet — mark and save it above.</p>}
          </div>

          <div className="card p-5 animate-fade-up" style={{ animationDelay: "160ms" }}>
            <h2 className="font-display text-base font-bold text-white">Recent Absences (school-wide)</h2>
            <ul className="mt-3 space-y-2.5">
              {absences.map((a) => (
                <li key={a.id} className="flex items-center justify-between gap-2 rounded-lg border border-line bg-surface-2/40 px-3 py-2">
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-medium text-foreground">{a.student?.name ?? "Unknown"}</span>
                    <span className="block text-xs text-muted">{a.student ? db.classes.find((c) => c.id === a.student?.classId)?.name + " " + db.classes.find((c) => c.id === a.student?.classId)?.section : ""}</span>
                  </span>
                  <span className="shrink-0 text-xs text-muted">{formatDate(a.date)}</span>
                </li>
              ))}
              {absences.length === 0 && <p className="text-sm text-muted">No absences recorded. 🎉</p>}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}