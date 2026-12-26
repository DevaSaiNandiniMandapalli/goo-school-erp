import { useMemo, useState } from "react";
import { FileSpreadsheet, Plus, Pencil, Trash2, Save, FileText } from "lucide-react";
import { useStore, type ExamRec } from "@/lib/store";
import { toast } from "@/components/toast";
import { PageHeader, DataTable, Modal, Field, PrimaryBtn, GhostBtn, Select, StatusChip, inputCls } from "@/components/crud";
import { cn, grade } from "@/lib/utils";

const blank = (classId: string): ExamRec => ({ id: "", name: "", term: "Term 1", classId, date: new Date().toISOString().slice(0, 10), maxMarks: 100, status: "Upcoming" });

export default function Exams() {
  const { db, update, user } = useStore();
  const canManage = ["Super Admin", "School Admin", "Principal", "Teacher"].includes(user?.role ?? "");
  const [draft, setDraft] = useState<ExamRec | null>(null);
  const [examId, setExamId] = useState<string | null>(null);
  const [scores, setScores] = useState<Record<string, number>>({});
  const [reportStudent, setReportStudent] = useState<string | null>(null);

  const exam = db.exams.find((e) => e.id === examId) ?? null;
  const clsName = (id: string) => { const c = db.classes.find((x) => x.id === id); return c ? c.name + " " + c.section : "—"; };

  function save() {
    if (!draft) return;
    if (draft.name.trim().length < 3) { toast("error", "Exam name must be at least 3 characters."); return; }
    if (draft.maxMarks <= 0) { toast("error", "Max marks must be positive."); return; }
    if (draft.id) {
      update((d) => { const i = d.exams.findIndex((x) => x.id === draft.id); if (i >= 0) d.exams[i] = draft; }, { type: "exam", message: "Updated exam: " + draft.name + " (" + clsName(draft.classId) + ")" });
      toast("success", "Exam updated.");
    } else {
      update((d) => { d.exams.push({ ...draft, id: "ex" + Date.now().toString(36) }); }, { type: "exam", message: "Exam scheduled: " + draft.name + " for " + clsName(draft.classId) + " on " + draft.date });
      toast("success", draft.name + " scheduled.");
    }
    setDraft(null);
  }

  function remove(e: ExamRec) {
    if (!window.confirm("Delete " + e.name + " (" + clsName(e.classId) + ") and all its marks?")) return;
    update((d) => {
      d.exams = d.exams.filter((x) => x.id !== e.id);
      d.marks = d.marks.filter((m) => m.examId !== e.id);
    }, { type: "exam", message: "Deleted exam: " + e.name });
    if (examId === e.id) setExamId(null);
    toast("success", "Exam deleted.");
  }

  const entry = useMemo(() => {
    if (!exam) return null;
    const cls = db.classes.find((c) => c.id === exam.classId);
    if (!cls) return null;
    const students = db.students.filter((s) => s.classId === exam.classId && s.status === "Active").sort((a, b) => a.rollNo - b.rollNo);
    const map: Record<string, number> = {};
    for (const m of db.marks.filter((m) => m.examId === exam.id)) map[m.studentId + "|" + m.subject] = m.score;
    return { cls, students, map };
  }, [exam, db]);

  function saveMarks() {
    if (!exam || !entry) return;
    let count = 0;
    update((d) => {
      for (const s of entry.students) {
        for (const sub of entry.cls.subjects) {
          const key = s.id + "|" + sub;
          if (scores[key] === undefined) continue;
          const score = Math.max(0, Math.min(exam.maxMarks, scores[key]));
          const i = d.marks.findIndex((m) => m.examId === exam.id && m.studentId === s.id && m.subject === sub);
          if (i >= 0) d.marks[i] = { ...d.marks[i], score };
          else d.marks.push({ id: "mk" + Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-4), examId: exam.id, studentId: s.id, subject: sub, score });
          count++;
        }
      }
      const ex = d.exams.find((x) => x.id === exam.id);
      if (ex) ex.status = "Completed";
    }, { type: "exam", message: `Marks published: ${exam.name} — ${clsName(exam.classId)} (${count} entries)` });
    setScores({});
    toast("success", count + " marks saved. Exam marked Completed.");
  }

  const report = useMemo(() => {
    if (!exam || !reportStudent || !entry) return null;
    const student = db.students.find((s) => s.id === reportStudent);
    if (!student) return null;
    const rows = entry.cls.subjects.map((sub) => {
      const m = db.marks.find((m) => m.examId === exam.id && m.studentId === student.id && m.subject === sub);
      const score = m?.score ?? 0;
      const pct = Math.round((score / exam.maxMarks) * 100);
      return { subject: sub, score, pct, grade: grade(pct).g };
    });
    const total = rows.reduce((a, r) => a + r.score, 0);
    const pct = rows.length ? Math.round((total / (rows.length * exam.maxMarks)) * 100) : 0;
    return { student, rows, total, pct, grade: grade(pct).g };
  }, [exam, reportStudent, entry, db]);

  return (
    <div>
      <PageHeader icon={FileSpreadsheet} title="Examination Management" subtitle="Exams, marks, grades and report cards"
        action={canManage ? <PrimaryBtn onClick={() => setDraft(blank(db.classes[0]?.id ?? ""))}><Plus className="h-4 w-4" /> Schedule Exam</PrimaryBtn> : undefined} />

      <DataTable
        rows={db.exams}
        columns={[
          { key: "name", label: "Exam", render: (e) => <span className="font-semibold">{e.name}</span> },
          { key: "class", label: "Class", render: (e) => <span>{clsName(e.classId)}</span> },
          { key: "term", label: "Term", render: (e) => <span className="text-muted">{e.term}</span> },
          { key: "date", label: "Date", render: (e) => <span className="text-muted">{e.date}</span> },
          { key: "max", label: "Max", render: (e) => <span>{e.maxMarks}</span> },
          { key: "status", label: "Status", render: (e) => <StatusChip status={e.status} /> },
          { key: "act", label: "", className: "text-right", render: (e) => (
            <span className="flex justify-end gap-1.5">
              <button onClick={() => { setExamId(e.id); setScores({}); }} className="rounded-lg px-2.5 py-1.5 text-xs font-bold text-brand-strong ring-1 ring-brand/30 transition-all hover:bg-brand/10">Marks</button>
              {canManage && <>
                <button onClick={() => setDraft(e)} aria-label={"Edit " + e.name} className="rounded-lg p-2 text-muted transition-colors hover:bg-brand/10 hover:text-brand-strong"><Pencil className="h-4 w-4" /></button>
                <button onClick={() => remove(e)} aria-label={"Delete " + e.name} className="rounded-lg p-2 text-muted transition-colors hover:bg-danger/10 hover:text-danger"><Trash2 className="h-4 w-4" /></button>
              </>}
            </span>
          ) },
        ]}
      />

      {/* marks entry */}
      <Modal open={!!exam} onClose={() => setExamId(null)} title={exam ? `Marks Entry — ${exam.name} (${clsName(exam.classId)})` : ""} wide>
        {exam && entry && (
          <div>
            <p className="mb-4 text-xs text-muted">Enter marks out of {exam.maxMarks}. Saving publishes the result and marks the exam Completed.</p>
            <div className="overflow-x-auto rounded-xl border border-line">
              <table className="w-full min-w-[560px] text-sm">
                <thead>
                  <tr className="border-b border-line bg-surface-2/70">
                    <th className="px-3 py-2.5 text-left text-xs font-bold uppercase text-muted">Roll</th>
                    <th className="px-3 py-2.5 text-left text-xs font-bold uppercase text-muted">Student</th>
                    {entry.cls.subjects.map((s) => <th key={s} className="px-2 py-2.5 text-center text-[10px] font-bold uppercase text-muted">{s.slice(0, 8)}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {entry.students.map((s) => (
                    <tr key={s.id} className="border-b border-line/60 last:border-0">
                      <td className="px-3 py-2 text-xs text-muted">#{s.rollNo}</td>
                      <td className="px-3 py-2 font-medium">{s.name}</td>
                      {entry.cls.subjects.map((sub) => {
                        const existing = entry.map[s.id + "|" + sub];
                        return (
                          <td key={sub} className="px-1.5 py-1.5">
                            <input type="number" min={0} max={exam.maxMarks}
                              value={scores[s.id + "|" + sub] ?? existing ?? ""}
                              onChange={(e) => setScores({ ...scores, [s.id + "|" + sub]: Number(e.target.value) })}
                              aria-label={s.name + " " + sub}
                              className="w-16 rounded-lg border border-line bg-surface-2/60 px-2 py-1.5 text-center text-sm text-foreground focus:border-brand/60 focus:outline-none" />
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="mt-4 flex justify-end gap-3">
              <GhostBtn onClick={() => setExamId(null)}>Close</GhostBtn>
              <PrimaryBtn onClick={saveMarks}><Save className="h-4 w-4" /> Save & Publish</PrimaryBtn>
            </div>
            {exam.status === "Completed" && (
              <div className="mt-4 border-t border-line pt-4">
                <p className="mb-2 text-xs font-bold uppercase tracking-wider text-muted">Report cards</p>
                <div className="flex flex-wrap gap-2">
                  {entry.students.map((s) => (
                    <button key={s.id} onClick={() => setReportStudent(s.id)}
                      className="rounded-lg border border-line bg-surface-2/50 px-3 py-1.5 text-xs font-semibold text-foreground transition-all hover:border-brand/40 hover:text-brand-strong">
                      <FileText className="mr-1 inline h-3 w-3" /> {s.name}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* report card */}
      <Modal open={!!report} onClose={() => setReportStudent(null)} title={report ? "Report Card — " + report.student.name : ""}>
        {report && exam && (
          <div>
            <div className="mb-4 flex items-center justify-between rounded-xl border border-brand/25 bg-[#12060a] px-4 py-3">
              <div>
                <p className="text-xs text-muted">{exam.name} · {exam.term}</p>
                <p className="font-display text-lg font-bold text-white">{report.pct}% overall</p>
              </div>
              <span className={cn("rounded-xl px-4 py-2 font-display text-2xl font-extrabold ring-1", grade(report.pct).tone)}>{report.grade}</span>
            </div>
            <table className="w-full text-sm">
              <thead><tr className="border-b border-line text-left text-xs font-bold uppercase text-muted">
                <th className="py-2">Subject</th><th className="py-2 text-center">Score</th><th className="py-2 text-center">%</th><th className="py-2 text-center">Grade</th>
              </tr></thead>
              <tbody>
                {report.rows.map((r) => (
                  <tr key={r.subject} className="border-b border-line/60 last:border-0">
                    <td className="py-2 font-medium text-foreground">{r.subject}</td>
                    <td className="py-2 text-center">{r.score}/{exam.maxMarks}</td>
                    <td className="py-2 text-center text-muted">{r.pct}%</td>
                    <td className="py-2 text-center"><span className={cn("rounded-full px-2 py-0.5 text-[11px] font-bold ring-1", grade(r.pct).tone)}>{r.grade}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-3 text-right text-sm text-muted">Total: <span className="font-bold text-foreground">{report.total}/{entry?.cls.subjects.length ? entry.cls.subjects.length * exam.maxMarks : 0}</span></p>
          </div>
        )}
      </Modal>

      {/* exam form */}
      <Modal open={!!draft} onClose={() => setDraft(null)} title={draft?.id ? "Edit Exam" : "Schedule Exam"}>
        {draft && (
          <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); save(); }}>
            <Field label="Exam name"><input className={inputCls} value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} placeholder="e.g. Unit Test 2" /></Field>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Class">
                <Select label="Class" value={draft.classId} onChange={(v) => setDraft({ ...draft, classId: v })} options={db.classes.map((c) => ({ value: c.id, label: c.name + " " + c.section }))} />
              </Field>
              <Field label="Term"><input className={inputCls} value={draft.term} onChange={(e) => setDraft({ ...draft, term: e.target.value })} /></Field>
              <Field label="Date"><input type="date" className={inputCls} value={draft.date} onChange={(e) => setDraft({ ...draft, date: e.target.value })} /></Field>
              <Field label="Max marks"><input type="number" min={1} className={inputCls} value={draft.maxMarks} onChange={(e) => setDraft({ ...draft, maxMarks: Number(e.target.value) })} /></Field>
            </div>
            <Field label="Status">
              <Select label="Status" value={draft.status} onChange={(v) => setDraft({ ...draft, status: v as ExamRec["status"] })} options={[{ value: "Upcoming", label: "Upcoming" }, { value: "Completed", label: "Completed" }]} />
            </Field>
            <div className="flex justify-end gap-3 pt-2">
              <GhostBtn onClick={() => setDraft(null)}>Cancel</GhostBtn>
              <PrimaryBtn type="submit">{draft.id ? "Save Changes" : "Schedule"}</PrimaryBtn>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}