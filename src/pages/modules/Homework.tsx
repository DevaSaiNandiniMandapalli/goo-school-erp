import { useMemo, useState } from "react";
import { BookOpenCheck, Plus, Pencil, Trash2, Users, Save } from "lucide-react";
import { useStore, type HomeworkRec } from "@/lib/store";
import { toast } from "@/components/toast";
import { PageHeader, Modal, Field, PrimaryBtn, GhostBtn, Select, StatusChip, inputCls } from "@/components/crud";
import { cn, formatDate, todayISO } from "@/lib/utils";

const blank = (classId: string, subject: string): HomeworkRec => ({ id: "", classId, subject, title: "", details: "", dueDate: todayISO(), assignedBy: "", submissions: [] });

export default function Homework() {
  const { db, update, user } = useStore();
  const canManage = user?.role === "Super Admin" || user?.role === "School Admin" || user?.role === "Principal" || user?.role === "Teacher";
  const [draft, setDraft] = useState<HomeworkRec | null>(null);
  const [viewing, setViewing] = useState<HomeworkRec | null>(null);

  // Students see only their class
  const myStudent = user?.role === "Student" ? db.students.find((s) => s.id === user.studentId) : null;
  const list = useMemo(() =>
    db.homework.filter((h) => (myStudent ? h.classId === myStudent.classId : true))
      .slice().sort((a, b) => a.dueDate.localeCompare(b.dueDate)),
  [db.homework, myStudent]);

  const clsName = (id: string) => { const c = db.classes.find((x) => x.id === id); return c ? c.name + " " + c.section : "—"; };
  const classStudents = (id: string) => db.students.filter((s) => s.classId === id && s.status === "Active").sort((a, b) => a.rollNo - b.rollNo);

  function save() {
    if (!draft) return;
    if (draft.title.trim().length < 3) { toast("error", "Give the homework a clear title."); return; }
    if (draft.id) {
      update((d) => { const i = d.homework.findIndex((x) => x.id === draft.id); if (i >= 0) d.homework[i] = draft; }, { type: "homework", message: "Updated homework: " + draft.title });
      toast("success", "Homework updated.");
    } else {
      update((d) => { d.homework.push({ ...draft, id: "hw" + Date.now().toString(36), assignedBy: user?.name ?? "Staff" }); }, { type: "homework", message: `Homework assigned: ${draft.title} (${clsName(draft.classId)}, due ${draft.dueDate})` });
      toast("success", "Homework assigned to " + clsName(draft.classId) + ".");
    }
    setDraft(null);
  }

  function toggleSubmission(hw: HomeworkRec, studentId: string) {
    update((d) => {
      const h = d.homework.find((x) => x.id === hw.id);
      if (!h) return;
      h.submissions = h.submissions.includes(studentId) ? h.submissions.filter((x) => x !== studentId) : [...h.submissions, studentId];
    }, { type: "homework", message: `Submission ${db.students.find((s) => s.id === studentId)?.name} — ${hw.title}` });
  }

  function remove(hw: HomeworkRec) {
    if (!window.confirm("Delete homework \"" + hw.title + "\"?")) return;
    update((d) => { d.homework = d.homework.filter((x) => x.id !== hw.id); }, { type: "homework", message: "Deleted homework: " + hw.title });
    toast("success", "Homework deleted.");
  }

  return (
    <div>
      <PageHeader icon={BookOpenCheck} title="Homework" subtitle={myStudent ? "Assignments for your class" : "Assignments and submissions"}
        action={canManage ? <PrimaryBtn onClick={() => setDraft(blank(db.classes[0]?.id ?? "", db.classes[0]?.subjects[0] ?? ""))}><Plus className="h-4 w-4" /> Assign Homework</PrimaryBtn> : undefined} />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {list.map((h, i) => {
          const students = classStudents(h.classId);
          const done = h.submissions.length;
          const overdue = h.dueDate < todayISO();
          const mine = myStudent ? h.submissions.includes(myStudent.id) : false;
          return (
            <div key={h.id} className="card group p-5 transition-all hover:-translate-y-1 hover:border-brand/35 animate-fade-up" style={{ animationDelay: `${(i % 3) * 70}ms` }}>
              <div className="flex items-start justify-between gap-2">
                <span className="rounded-full bg-brand/10 px-2.5 py-1 text-[11px] font-bold text-brand-strong ring-1 ring-brand/25">{h.subject}</span>
                {canManage ? (
                  <span className="flex gap-1">
                    <button onClick={() => setDraft(h)} aria-label="Edit" className="rounded-lg p-1.5 text-muted hover:bg-brand/10 hover:text-brand-strong"><Pencil className="h-4 w-4" /></button>
                    <button onClick={() => remove(h)} aria-label="Delete" className="rounded-lg p-1.5 text-muted hover:bg-danger/10 hover:text-danger"><Trash2 className="h-4 w-4" /></button>
                  </span>
                ) : <StatusChip status={mine ? "Submitted" : overdue ? "Overdue" : "Pending"} />}
              </div>
              <h3 className="mt-3 font-display text-[15px] font-bold text-white">{h.title}</h3>
              <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted">{h.details}</p>
              <div className="mt-3 flex items-center justify-between text-xs text-muted">
                <span className={cn(overdue && !mine && "text-danger")}>Due {formatDate(h.dueDate)}</span>
                <span>{clsName(h.classId)}</span>
              </div>
              {canManage && (
                <button onClick={() => setViewing(h)} className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-xl border border-line bg-surface py-2 text-xs font-bold text-foreground transition-all hover:border-brand/40">
                  <Users className="h-3.5 w-3.5 text-brand-strong" /> Submissions {done}/{students.length}
                </button>
              )}
            </div>
          );
        })}
        {list.length === 0 && <p className="col-span-full py-10 text-center text-sm text-muted">No homework assigned yet.</p>}
      </div>

      {/* submissions modal */}
      <Modal open={!!viewing} onClose={() => setViewing(null)} title={viewing ? "Submissions — " + viewing.title : ""}>
        {viewing && (
          <ul className="space-y-2">
            {classStudents(viewing.classId).map((s) => {
              const done = viewing.submissions.includes(s.id);
              return (
                <li key={s.id}>
                  <button onClick={() => { toggleSubmission(viewing, s.id); setViewing({ ...viewing, submissions: done ? viewing.submissions.filter((x) => x !== s.id) : [...viewing.submissions, s.id] }); }}
                    className="flex w-full items-center justify-between rounded-xl border border-line bg-surface-2/40 px-4 py-2.5 text-left transition-all hover:border-brand/40">
                    <span className="text-sm font-medium text-foreground">#{s.rollNo} {s.name}</span>
                    <span className={cn("rounded-full px-2.5 py-0.5 text-[11px] font-bold ring-1", done ? "bg-emerald-500/10 text-emerald-400 ring-emerald-500/25" : "bg-surface-2 text-muted ring-line")}>
                      {done ? "Submitted" : "Pending"}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </Modal>

      {/* assign/edit modal */}
      <Modal open={!!draft} onClose={() => setDraft(null)} title={draft?.id ? "Edit Homework" : "Assign Homework"} wide>
        {draft && (
          <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); save(); }}>
            <div className="grid gap-4 sm:grid-cols-3">
              <Field label="Class">
                <Select label="Class" value={draft.classId} onChange={(v) => {
                  const c = db.classes.find((x) => x.id === v);
                  setDraft({ ...draft, classId: v, subject: c?.subjects[0] ?? draft.subject });
                }} options={db.classes.map((c) => ({ value: c.id, label: c.name + " " + c.section }))} />
              </Field>
              <Field label="Subject">
                <Select label="Subject" value={draft.subject} onChange={(v) => setDraft({ ...draft, subject: v })}
                  options={(db.classes.find((c) => c.id === draft.classId)?.subjects ?? []).map((s) => ({ value: s, label: s }))} />
              </Field>
              <Field label="Due date"><input type="date" className={inputCls} value={draft.dueDate} onChange={(e) => setDraft({ ...draft, dueDate: e.target.value })} /></Field>
            </div>
            <Field label="Title"><input className={inputCls} value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} placeholder="e.g. Algebra worksheet 3.2" /></Field>
            <Field label="Details"><textarea rows={3} className={cn(inputCls, "resize-none")} value={draft.details} onChange={(e) => setDraft({ ...draft, details: e.target.value })} /></Field>
            <div className="flex justify-end gap-3 pt-2">
              <GhostBtn onClick={() => setDraft(null)}>Cancel</GhostBtn>
              <PrimaryBtn type="submit"><Save className="h-4 w-4" /> {draft.id ? "Save Changes" : "Assign"}</PrimaryBtn>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}