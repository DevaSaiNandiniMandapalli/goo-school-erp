import { useMemo, useState } from "react";
import { School, Plus, Pencil, Trash2, Save } from "lucide-react";
import { useStore, type ClassRec } from "@/lib/store";
import { toast } from "@/components/toast";
import { PageHeader, Modal, Field, PrimaryBtn, GhostBtn, SearchBox, Select, inputCls } from "@/components/crud";
import { SUBJECT_LIST } from "@/lib/schoolSeed";
import { cn } from "@/lib/utils";

const blank = (teacherId: string): ClassRec => ({ id: "", name: "Class ", section: "A", classTeacherId: teacherId, subjects: [] });

export default function Classes() {
  const { db, update } = useStore();
  const [q, setQ] = useState("");
  const [draft, setDraft] = useState<ClassRec | null>(null);

  const rows = useMemo(() => {
    const s = q.trim().toLowerCase();
    return db.classes.filter((c) => !s || (c.name + c.section).toLowerCase().includes(s));
  }, [db.classes, q]);

  const studentsIn = (id: string) => db.students.filter((s) => s.classId === id).length;

  function save() {
    if (!draft) return;
    if (!draft.name.trim()) { toast("error", "Enter a class name (e.g. Class 11)."); return; }
    if (draft.subjects.length === 0) { toast("error", "Pick at least one subject."); return; }
    if (!draft.classTeacherId) { toast("error", "Assign a class teacher."); return; }
    if (draft.id) {
      update((d) => { const i = d.classes.findIndex((x) => x.id === draft.id); if (i >= 0) d.classes[i] = draft; }, { type: "class", message: "Updated class: " + draft.name + " " + draft.section });
      toast("success", draft.name + " " + draft.section + " updated.");
    } else {
      const dup = db.classes.some((c) => c.name === draft.name.trim() && c.section === draft.section);
      if (dup) { toast("error", draft.name + " " + draft.section + " already exists."); return; }
      update((d) => { d.classes.push({ ...draft, id: "cls" + Date.now().toString(36), name: draft.name.trim() }); }, { type: "class", message: "New class created: " + draft.name.trim() + " " + draft.section });
      toast("success", draft.name.trim() + " " + draft.section + " created.");
    }
    setDraft(null);
  }

  function remove(c: ClassRec) {
    const n = studentsIn(c.id);
    if (!window.confirm("Remove " + c.name + " " + c.section + (n ? " with " + n + " students" : "") + "? Students must be reassigned first.")) return;
    if (n > 0) { toast("error", "Move the " + n + " students of this class to another class first."); return; }
    update((d) => {
      d.classes = d.classes.filter((x) => x.id !== c.id);
      d.timetable = d.timetable.filter((s) => s.classId !== c.id);
      d.exams = d.exams.filter((e) => e.classId !== c.id);
    }, { type: "class", message: "Removed class: " + c.name + " " + c.section });
    toast("success", c.name + " " + c.section + " removed.");
  }

  const teacherName = (id: string) => db.staff.find((s) => s.id === id)?.name ?? "—";

  return (
    <div>
      <PageHeader icon={School} title="Class Management" subtitle="Classes, sections, subjects and class teachers"
        action={<PrimaryBtn onClick={() => setDraft(blank(db.staff[0]?.id ?? ""))}><Plus className="h-4 w-4" /> New Class</PrimaryBtn>} />

      <div className="mb-4 animate-fade-up"><SearchBox value={q} onChange={setQ} placeholder="Search classes…" /></div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {rows.map((c, i) => (
          <div key={c.id} className="card group p-5 transition-all hover:-translate-y-1 hover:border-brand/35 animate-fade-up" style={{ animationDelay: `${i * 60}ms` }}>
            <div className="flex items-start justify-between">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand/15 text-brand-strong ring-1 ring-brand/30">
                <School className="h-5 w-5" />
              </span>
              <span className="flex gap-1.5">
                <button onClick={() => setDraft(c)} aria-label={"Edit " + c.name} className="rounded-lg p-2 text-muted transition-colors hover:bg-brand/10 hover:text-brand-strong"><Pencil className="h-4 w-4" /></button>
                <button onClick={() => remove(c)} aria-label={"Remove " + c.name} className="rounded-lg p-2 text-muted transition-colors hover:bg-danger/10 hover:text-danger"><Trash2 className="h-4 w-4" /></button>
              </span>
            </div>
            <h3 className="mt-3 font-display text-lg font-bold text-white">{c.name} <span className="text-brand-strong">· {c.section}</span></h3>
            <p className="mt-0.5 text-xs text-muted">Class teacher: <span className="text-foreground">{teacherName(c.classTeacherId)}</span></p>
            <p className="mt-1 text-xs text-muted">{studentsIn(c.id)} students</p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {c.subjects.map((s) => <span key={s} className="rounded-full bg-surface-2 px-2 py-0.5 text-[11px] font-medium text-muted ring-1 ring-line">{s}</span>)}
            </div>
          </div>
        ))}
        {rows.length === 0 && <p className="col-span-full py-10 text-center text-sm text-muted">No classes match your search.</p>}
      </div>

      <Modal open={!!draft} onClose={() => setDraft(null)} title={draft?.id ? "Edit Class" : "New Class"} wide>
        {draft && (
          <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); save(); }}>
            <div className="grid gap-4 sm:grid-cols-3">
              <Field label="Class name"><input className={inputCls} value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} placeholder="Class 11" /></Field>
              <Field label="Section"><Select label="Section" value={draft.section} onChange={(v) => setDraft({ ...draft, section: v })} options={["A", "B", "C"].map((s) => ({ value: s, label: "Section " + s }))} /></Field>
              <Field label="Class teacher">
                <Select label="Class teacher" value={draft.classTeacherId} onChange={(v) => setDraft({ ...draft, classTeacherId: v })}
                  options={db.staff.map((s) => ({ value: s.id, label: s.name }))} />
              </Field>
            </div>
            <Field label="Subjects">
              <div className="flex flex-wrap gap-2">
                {SUBJECT_LIST.map((s) => {
                  const on = draft.subjects.includes(s);
                  return (
                    <button key={s} type="button" onClick={() => setDraft({ ...draft, subjects: on ? draft.subjects.filter((x) => x !== s) : [...draft.subjects, s] })}
                      className={cn("rounded-full px-3 py-1.5 text-xs font-semibold ring-1 transition-all", on ? "bg-brand text-white ring-brand glow-red-sm" : "bg-surface-2 text-muted ring-line hover:text-foreground")}>
                      {s}
                    </button>
                  );
                })}
              </div>
            </Field>
            <div className="flex justify-end gap-3 pt-2">
              <GhostBtn onClick={() => setDraft(null)}>Cancel</GhostBtn>
              <PrimaryBtn type="submit"><Save className="h-4 w-4" /> {draft.id ? "Save Changes" : "Create Class"}</PrimaryBtn>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}