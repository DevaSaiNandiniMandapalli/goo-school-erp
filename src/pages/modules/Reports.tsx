import { useMemo, useState } from "react";
import { BarChart3, TrendingUp, IndianRupee, ClipboardCheck } from "lucide-react";
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { useStore } from "@/lib/store";
import { PageHeader, ExportBtn, exportCsv } from "@/components/crud";
import { cn, inr } from "@/lib/utils";

const tooltipCls = { borderRadius: 12, border: "1px solid var(--line)", background: "var(--surface)", fontSize: 12, color: "var(--fg)", boxShadow: "0 8px 24px rgba(0,0,0,0.5)" };
const TABS = [
  { id: "academic", label: "Academic", icon: TrendingUp },
  { id: "attendance", label: "Attendance", icon: ClipboardCheck },
  { id: "financial", label: "Financial", icon: IndianRupee },
] as const;

export default function Reports() {
  const { db } = useStore();
  const [tab, setTab] = useState<(typeof TABS)[number]["id"]>("academic");

  const academic = useMemo(() => {
    const perClass = db.classes.map((c) => {
      const examIds = db.exams.filter((e) => e.classId === c.id && e.status === "Completed").map((e) => e.id);
      const examMax = new Map(db.exams.filter((e) => examIds.includes(e.id)).map((e) => [e.id, e.maxMarks]));
      const ms = db.marks.filter((m) => examIds.includes(m.examId));
      const pct = ms.length ? Math.round(ms.reduce((a, m) => a + (m.score / (examMax.get(m.examId) ?? 100)) * 100, 0) / ms.length) : 0;
      return { label: c.name.replace("Class ", "C") + c.section, value: pct, students: db.students.filter((s) => s.classId === c.id).length };
    });
    const top = db.students.map((s) => {
      const own = db.marks.filter((m) => m.studentId === s.id);
      if (own.length === 0) return null;
      const examMax = new Map(db.exams.map((e) => [e.id, e.maxMarks]));
      const pct = Math.round(own.reduce((a, m) => a + (m.score / (examMax.get(m.examId) ?? 100)) * 100, 0) / own.length);
      return { name: s.name, pct, class: db.classes.find((c) => c.id === s.classId) };
    }).filter((x): x is { name: string; pct: number; class: typeof db.classes[number] } => !!x).sort((a, b) => b.pct - a.pct).slice(0, 5);
    return { perClass, top };
  }, [db]);

  const attendance = useMemo(() => {
    const dates = Array.from(new Set(db.attendance.map((a) => a.date))).sort();
    const trend = dates.map((d) => {
      const recs = db.attendance.filter((a) => a.date === d);
      const present = recs.filter((a) => a.status === "Present").length;
      return { label: d.slice(5), value: recs.length ? Math.round((present / recs.length) * 100) : 0 };
    });
    const perClass = db.classes.map((c) => {
      const recs = db.attendance.filter((a) => a.classId === c.id);
      const present = recs.filter((a) => a.status === "Present").length;
      return { label: c.name.replace("Class ", "C") + c.section, value: recs.length ? Math.round((present / recs.length) * 100) : 0 };
    });
    return { trend, perClass };
  }, [db]);

  const financial = useMemo(() => {
    const terms = Array.from(new Set(db.fees.map((f) => f.term)));
    const perTerm = terms.map((t) => {
      const recs = db.fees.filter((f) => f.term === t);
      return {
        label: t,
        Collected: recs.reduce((a, f) => a + f.paid, 0),
        Pending: recs.reduce((a, f) => a + (f.amount - f.paid), 0),
      };
    });
    const billed = db.fees.reduce((a, f) => a + f.amount, 0);
    const paid = db.fees.reduce((a, f) => a + f.paid, 0);
    const defaulters = db.fees.filter((f) => f.paid < f.amount).length;
    return { perTerm, billed, paid, pending: billed - paid, defaulters };
  }, [db]);

  return (
    <div>
      <PageHeader icon={BarChart3} title="Reports" subtitle="Academic, attendance and financial reports" />

      <div className="mb-5 flex flex-wrap items-center gap-3 animate-fade-up">
        <div className="flex rounded-xl border border-line bg-surface-2/70 p-1">
          {TABS.map((t) => (
            <button key={t.id} onClick={() => setTab(t.id)}
              className={cn("flex items-center gap-1.5 rounded-lg px-4 py-1.5 text-xs font-bold transition-all", tab === t.id ? "bg-brand text-white glow-red-sm" : "text-muted hover:text-foreground")}>
              <t.icon className="h-3.5 w-3.5" /> {t.label}
            </button>
          ))}
        </div>
        <div className="flex-1" />
        {tab === "academic" && <ExportBtn onClick={() => exportCsv("academic-report.csv", academic.perClass.map((r) => ({ class: r.label, students: r.students, avgPercent: r.value })))} />}
        {tab === "attendance" && <ExportBtn onClick={() => exportCsv("attendance-report.csv", attendance.perClass.map((r) => ({ class: r.label, attendancePercent: r.value })))} />}
        {tab === "financial" && <ExportBtn onClick={() => exportCsv("financial-report.csv", financial.perTerm.map((r) => ({ term: r.label, collected: r.Collected, pending: r.Pending })))} />}
      </div>

      {tab === "academic" && (
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="card p-5 animate-fade-up">
            <h2 className="font-display text-base font-bold text-white">Average performance by class</h2>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={academic.perClass} margin={{ top: 16, right: 5, bottom: 0, left: -22 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--line)" vertical={false} />
                <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: "var(--fg-muted)" }} />
                <YAxis domain={[0, 100]} tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: "var(--fg-muted)" }} />
                <Tooltip contentStyle={tooltipCls} formatter={(v) => [v + "%", "Average"]} cursor={{ fill: "rgba(242,13,24,0.08)" }} />
                <Bar dataKey="value" fill="#f20d18" radius={[6, 6, 0, 0]} animationDuration={1000} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="card p-5 animate-fade-up" style={{ animationDelay: "100ms" }}>
            <h2 className="font-display text-base font-bold text-white">Top performers (all exams)</h2>
            <ul className="mt-4 space-y-3">
              {academic.top.map((t, i) => (
                <li key={t.name} className="flex items-center gap-3 rounded-xl border border-line bg-surface-2/40 px-4 py-3">
                  <span className={cn("flex h-8 w-8 items-center justify-center rounded-full text-xs font-extrabold ring-1",
                    i === 0 ? "bg-amber-500/15 text-amber-400 ring-amber-500/30" : "bg-surface-2 text-muted ring-line")}>{i + 1}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold text-foreground">{t.name}</span>
                    <span className="block text-xs text-muted">{t.class?.name} {t.class?.section}</span>
                  </span>
                  <span className="font-display text-lg font-bold text-brand-strong">{t.pct}%</span>
                </li>
              ))}
              {academic.top.length === 0 && <p className="text-sm text-muted">No published marks yet.</p>}
            </ul>
          </div>
        </div>
      )}

      {tab === "attendance" && (
        <div className="grid gap-4">
          <div className="card p-5 animate-fade-up">
            <h2 className="font-display text-base font-bold text-white">School-wide daily attendance %</h2>
            <ResponsiveContainer width="100%" height={260}>
              <LineChart data={attendance.trend} margin={{ top: 16, right: 10, bottom: 0, left: -22 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--line)" vertical={false} />
                <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: "var(--fg-muted)" }} />
                <YAxis domain={[0, 100]} tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: "var(--fg-muted)" }} />
                <Tooltip contentStyle={tooltipCls} formatter={(v) => [v + "%", "Present"]} />
                <Line type="monotone" dataKey="value" stroke="#f20d18" strokeWidth={2.5} dot={{ r: 3, fill: "#f20d18" }} animationDuration={1000} />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div className="card p-5 animate-fade-up" style={{ animationDelay: "100ms" }}>
            <h2 className="font-display text-base font-bold text-white">Attendance by class (all recorded days)</h2>
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={attendance.perClass} layout="vertical" margin={{ top: 0, right: 20, bottom: 0, left: -10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--line)" horizontal={false} />
                <XAxis type="number" domain={[0, 100]} tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: "var(--fg-muted)" }} />
                <YAxis type="category" dataKey="label" width={56} tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: "var(--fg-muted)" }} />
                <Tooltip contentStyle={tooltipCls} formatter={(v) => [v + "%", "Present"]} cursor={{ fill: "rgba(242,13,24,0.08)" }} />
                <Bar dataKey="value" fill="#f20d18" radius={[0, 6, 6, 0]} animationDuration={1000} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {tab === "financial" && (
        <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
          <div className="card p-5 animate-fade-up">
            <h2 className="font-display text-base font-bold text-white">Collection by term</h2>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={financial.perTerm} margin={{ top: 16, right: 5, bottom: 0, left: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--line)" vertical={false} />
                <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: "var(--fg-muted)" }} />
                <YAxis tickFormatter={(v: number) => "₹" + (v / 1000) + "k"} tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: "var(--fg-muted)" }} />
                <Tooltip contentStyle={tooltipCls} formatter={(v) => inr(Number(v))} cursor={{ fill: "rgba(242,13,24,0.08)" }} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="Collected" fill="#10b981" radius={[6, 6, 0, 0]} animationDuration={1000} />
                <Bar dataKey="Pending" fill="#f20d18" radius={[6, 6, 0, 0]} animationDuration={1000} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="card p-5 animate-fade-up" style={{ animationDelay: "100ms" }}>
            <h2 className="font-display text-base font-bold text-white">Financial summary</h2>
            <div className="mt-4 space-y-3">
              {[
                { l: "Total billed", v: inr(financial.billed) },
                { l: "Collected", v: inr(financial.paid) },
                { l: "Pending", v: inr(financial.pending) },
                { l: "Records with dues", v: String(financial.defaulters) },
              ].map((r) => (
                <div key={r.l} className="flex items-center justify-between rounded-xl border border-line bg-surface-2/40 px-4 py-3">
                  <span className="text-sm text-muted">{r.l}</span>
                  <span className="font-display text-lg font-bold text-foreground">{r.v}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}