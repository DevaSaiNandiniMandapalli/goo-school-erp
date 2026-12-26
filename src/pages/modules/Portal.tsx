import { useMemo, useState } from "react";
import { UserRound, ClipboardCheck, FileSpreadsheet, BookOpenCheck, CalendarDays, Megaphone, Wallet, GraduationCap } from "lucide-react";
import { Link } from "react-router-dom";
import { useStore } from "@/lib/store";
import { toast } from "@/components/toast";
import { PageHeader, StatusChip } from "@/components/crud";
import { cn, grade, inr, todayISO, formatDate } from "@/lib/utils";

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export default function Portal() {
  const { db, user, update } = useStore();
  const isParent = user?.role === "Parent";
  const student = useMemo(() => db.students.find((s) => s.id === user?.studentId), [db.students, user]);
  const [tab, setTab] = useState<"overview" | "results" | "homework">("overview");

  if (!student) {
    return (
      <div className="card mx-auto max-w-md p-10 text-center">
        <p className="text-4xl">🎓</p>
        <h2 className="mt-3 font-display text-xl font-bold text-white">No student linked</h2>
        <p className="mt-2 text-sm text-muted">This demo account has no linked student record. Try the Student or Parent demo login.</p>
      </div>
    );
  }

  const stu = student;
  const cls = db.classes.find((c) => c.id === student.classId)!;
  const clsName = cls.name + " " + cls.section;

  const att = db.attendance.filter((a) => a.studentId === student.id);
  const attPct = att.length ? Math.round((att.filter((a) => a.status === "Present").length / att.length) * 100) : 0;
  const absences = att.filter((a) => a.status === "Absent").slice(-4).reverse();

  const completedExams = db.exams.filter((e) => e.classId === cls.id && e.status === "Completed");
  const homework = db.homework.filter((h) => h.classId === cls.id).sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  const todayDay = DAYS[(new Date().getDay() + 6) % 7];
  const todaySlots = db.timetable.filter((s) => s.classId === cls.id && s.day === todayDay).sort((a, b) => a.period - b.period);
  const myFees = db.fees.filter((f) => f.studentId === student.id);
  const feeDue = myFees.reduce((a, f) => a + (f.amount - f.paid), 0);
  const notices = db.notices.filter((n) => n.audience === "All" || n.audience === (isParent ? "Parents" : "Students")).slice(0, 4);

  function toggleSubmit(hwId: string, done: boolean) {
    update((d) => {
      const h = d.homework.find((x) => x.id === hwId);
      if (!h) return;
      h.submissions = done ? h.submissions.filter((x) => x !== stu.id) : [...h.submissions, stu.id];
    }, { type: "homework", message: (done ? "Submission withdrawn: " : "Homework submitted: ") + db.homework.find((h) => h.id === hwId)?.title + " — " + stu.name });
    toast("success", done ? "Submission withdrawn." : "Homework submitted. 🎉");
  }

  return (
    <div>
      <PageHeader icon={UserRound} title={isParent ? "Parent Portal" : "Student Portal"} subtitle={isParent ? "Monitoring " + student.name : "Your academics at a glance"} />

      {/* student card */}
      <div className="card relative mb-5 overflow-hidden p-6 animate-fade-up">
        <div className="pointer-events-none absolute inset-0" style={{ background: "radial-gradient(420px 180px at 90% 20%, rgba(242,13,24,0.16), transparent 60%)" }} />
        <div className="relative flex flex-wrap items-center gap-5">
          <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-rose-500 to-rose-800 font-display text-xl font-extrabold text-white glow-red-sm">
            {student.name.split(" ").map((p) => p[0]).join("")}
          </span>
          <div className="min-w-0 flex-1">
            <h2 className="font-display text-xl font-extrabold text-white">{student.name}</h2>
            <p className="text-sm text-muted">{student.admNo} · {clsName} · Roll #{student.rollNo}</p>
          </div>
          <div className="flex gap-6">
            <div><p className="font-display text-2xl font-extrabold text-brand-strong">{attPct}%</p><p className="text-xs text-muted">Attendance</p></div>
            <div><p className={cn("font-display text-2xl font-extrabold", feeDue > 0 ? "text-amber-400" : "text-emerald-400")}>{feeDue > 0 ? inr(feeDue) : "Clear"}</p><p className="text-xs text-muted">Fee dues</p></div>
          </div>
        </div>
      </div>

      {/* tabs */}
      <div className="mb-5 flex rounded-xl border border-line bg-surface-2/70 p-1 animate-fade-up sm:w-fit">
        {([["overview", "Overview"], ["results", "Results"], ["homework", "Homework"]] as const).map(([id, label]) => (
          <button key={id} onClick={() => setTab(id)}
            className={cn("flex-1 rounded-lg px-5 py-1.5 text-xs font-bold transition-all sm:flex-none", tab === id ? "bg-brand text-white glow-red-sm" : "text-muted hover:text-foreground")}>
            {label}
          </button>
        ))}
      </div>

      {tab === "overview" && (
        <div className="grid gap-4 lg:grid-cols-3">
          <div className="card p-5 animate-fade-up">
            <h2 className="flex items-center gap-2 font-display text-base font-bold text-white"><ClipboardCheck className="h-4 w-4 text-brand-strong" /> Attendance</h2>
            <p className="mt-3 font-display text-3xl font-extrabold text-white">{attPct}%</p>
            <p className="text-xs text-muted">{att.filter((a) => a.status === "Present").length} of {att.length} recorded days present</p>
            <ul className="mt-4 space-y-2">
              {absences.map((a) => (
                <li key={a.id} className="flex items-center justify-between rounded-lg border border-line bg-surface-2/40 px-3 py-2 text-sm">
                  <span className="text-muted">{formatDate(a.date)}</span>
                  <StatusChip status={a.status} />
                </li>
              ))}
              {absences.length === 0 && <p className="text-sm text-emerald-400">No recent absences. 🎉</p>}
            </ul>
          </div>

          <div className="card p-5 animate-fade-up" style={{ animationDelay: "90ms" }}>
            <h2 className="flex items-center gap-2 font-display text-base font-bold text-white"><CalendarDays className="h-4 w-4 text-brand-strong" /> Today's Timetable</h2>
            <p className="mt-1 text-xs text-muted">{todayDay}</p>
            <ul className="mt-3 space-y-2">
              {todaySlots.map((s) => (
                <li key={s.id} className="flex items-center justify-between rounded-lg border border-line bg-surface-2/40 px-3 py-2 text-sm">
                  <span className="font-semibold text-foreground">P{s.period} · {s.subject}</span>
                  <span className="text-xs text-muted">{db.staff.find((t) => t.id === s.teacherId)?.name.split(" ")[0]}</span>
                </li>
              ))}
              {todaySlots.length === 0 && <p className="text-sm text-muted">No classes today.</p>}
            </ul>
            <Link to="/timetable" className="mt-3 block rounded-xl border border-line bg-surface py-2 text-center text-xs font-bold text-foreground transition-all hover:border-brand/40">Full timetable</Link>
          </div>

          <div className="space-y-4">
            <div className="card p-5 animate-fade-up" style={{ animationDelay: "160ms" }}>
              <h2 className="flex items-center gap-2 font-display text-base font-bold text-white"><Wallet className="h-4 w-4 text-brand-strong" /> Fees</h2>
              <ul className="mt-3 space-y-2">
                {myFees.map((f) => (
                  <li key={f.id} className="flex items-center justify-between rounded-lg border border-line bg-surface-2/40 px-3 py-2 text-sm">
                    <span>{f.term}</span>
                    <span className="flex items-center gap-2">
                      <span className="text-xs text-muted">{inr(f.paid)}/{inr(f.amount)}</span>
                      <StatusChip status={f.paid >= f.amount ? "Paid" : f.paid > 0 ? "Partial" : "Pending"} />
                    </span>
                  </li>
                ))}
              </ul>
              {isParent && feeDue > 0 && <Link to="/fees" className="mt-3 flex items-center justify-center gap-1.5 rounded-xl bg-brand py-2.5 text-xs font-bold text-white glow-red-sm transition-all hover:bg-brand-strong"><Wallet className="h-3.5 w-3.5" /> Pay Fees</Link>}
            </div>
            <div className="card p-5 animate-fade-up" style={{ animationDelay: "220ms" }}>
              <h2 className="flex items-center gap-2 font-display text-base font-bold text-white"><Megaphone className="h-4 w-4 text-brand-strong" /> Notices</h2>
              <ul className="mt-3 space-y-2">
                {notices.map((n) => (
                  <li key={n.id} className="rounded-lg border border-line bg-surface-2/40 px-3 py-2">
                    <p className="truncate text-sm font-semibold text-foreground">{n.title}</p>
                    <p className="text-xs text-muted">{formatDate(n.date)}</p>
                  </li>
                ))}
              </ul>
              <Link to="/notices" className="mt-3 block rounded-xl border border-line bg-surface py-2 text-center text-xs font-bold text-foreground transition-all hover:border-brand/40">All notices</Link>
            </div>
          </div>
        </div>
      )}

      {tab === "results" && (
        <div className="space-y-4">
          {completedExams.length === 0 && <p className="card p-10 text-center text-sm text-muted">No published results yet.</p>}
          {completedExams.map((e, i) => {
            const rows = cls.subjects.map((sub) => {
              const m = db.marks.find((m) => m.examId === e.id && m.studentId === student.id);
              const score = m ? (m.subject === sub ? m.score : db.marks.find((x) => x.examId === e.id && x.studentId === student.id && x.subject === sub)?.score ?? 0) : 0;
              const pct = Math.round((score / e.maxMarks) * 100);
              return { subject: sub, score, pct };
            });
            const total = rows.reduce((a, r) => a + r.score, 0);
            const pct = rows.length ? Math.round(rows.reduce((a, r) => a + r.pct, 0) / rows.length) : 0;
            return (
              <div key={e.id} className="card p-5 animate-fade-up" style={{ animationDelay: `${i * 80}ms` }}>
                <div className="flex items-center justify-between">
                  <h2 className="flex items-center gap-2 font-display text-base font-bold text-white"><FileSpreadsheet className="h-4 w-4 text-brand-strong" /> {e.name} · {e.term}</h2>
                  <span className="flex items-center gap-3">
                    <span className="font-display text-lg font-bold text-foreground">{pct}%</span>
                    <span className={cn("rounded-full px-3 py-1 text-xs font-extrabold ring-1", grade(pct).tone)}>{grade(pct).g}</span>
                  </span>
                </div>
                <div className="mt-4 overflow-x-auto rounded-xl border border-line">
                  <table className="w-full min-w-[420px] text-sm">
                    <thead><tr className="border-b border-line bg-surface-2/70 text-left text-xs font-bold uppercase text-muted">
                      <th className="px-4 py-2.5">Subject</th><th className="px-4 py-2.5 text-center">Score</th><th className="px-4 py-2.5 text-center">%</th><th className="px-4 py-2.5 text-center">Grade</th>
                    </tr></thead>
                    <tbody>
                      {rows.map((r) => (
                        <tr key={r.subject} className="border-b border-line/60 last:border-0">
                          <td className="px-4 py-2.5 font-medium text-foreground">{r.subject}</td>
                          <td className="px-4 py-2.5 text-center">{r.score}/{e.maxMarks}</td>
                          <td className="px-4 py-2.5 text-center text-muted">{r.pct}%</td>
                          <td className="px-4 py-2.5 text-center"><span className={cn("rounded-full px-2 py-0.5 text-[11px] font-bold ring-1", grade(r.pct).tone)}>{grade(r.pct).g}</span></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p className="mt-2 text-right text-xs text-muted">Total {total}/{rows.length * e.maxMarks}</p>
              </div>
            );
          })}
        </div>
      )}

      {tab === "homework" && (
        <div className="grid gap-4 md:grid-cols-2">
          {homework.map((h, i) => {
            const done = h.submissions.includes(student.id);
            const overdue = h.dueDate < todayISO() && !done;
            return (
              <div key={h.id} className={cn("card p-5 animate-fade-up", overdue && "border-danger/30")} style={{ animationDelay: `${(i % 4) * 70}ms` }}>
                <div className="flex items-start justify-between gap-2">
                  <span className="rounded-full bg-brand/10 px-2.5 py-1 text-[11px] font-bold text-brand-strong ring-1 ring-brand/25">{h.subject}</span>
                  <StatusChip status={done ? "Submitted" : overdue ? "Overdue" : "Pending"} />
                </div>
                <h3 className="mt-3 font-display text-[15px] font-bold text-white">{h.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-muted">{h.details}</p>
                <div className="mt-3 flex items-center justify-between">
                  <span className={cn("text-xs", overdue ? "text-danger" : "text-muted")}>Due {formatDate(h.dueDate)}</span>
                  <button onClick={() => toggleSubmit(h.id, done)}
                    className={cn("rounded-xl px-4 py-2 text-xs font-bold transition-all active:scale-[0.98]",
                      done ? "border border-emerald-500/40 bg-emerald-500/10 text-emerald-400" : "bg-brand text-white glow-red-sm hover:bg-brand-strong")}>
                    {done ? "Withdraw submission" : "Mark as submitted"}
                  </button>
                </div>
              </div>
            );
          })}
          {homework.length === 0 && <p className="col-span-full py-10 text-center text-sm text-muted">No homework assigned.</p>}
        </div>
      )}
    </div>
  );
}