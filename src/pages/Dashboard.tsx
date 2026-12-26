import { useMemo } from "react";
import {
  Users, GraduationCap, School, ClipboardCheck, IndianRupee, AlertCircle, FileSpreadsheet,
  ArrowRight, UserPlus, IndianRupee as Rupee, Megaphone, CalendarDays, TrendingUp, Activity,
} from "lucide-react";
import { Link } from "react-router-dom";
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { useStore } from "@/lib/store";
import { RedGlobe } from "@/components/visuals";
import { cn, timeAgo, inr, todayISO } from "@/lib/utils";
import { PageHeader } from "@/components/crud";

const tooltipCls = {
  borderRadius: 12, border: "1px solid var(--line)", background: "var(--surface)",
  fontSize: 12, color: "var(--fg)", boxShadow: "0 8px 24px rgba(0,0,0,0.5)",
};

export default function Dashboard() {
  const { db, user, can } = useStore();

  const data = useMemo(() => {
    const today = todayISO();
    const todayAtt = db.attendance.filter((a) => a.date === today);
    const presentToday = todayAtt.filter((a) => a.status === "Present").length;
    const attPct = todayAtt.length > 0 ? Math.round((presentToday / todayAtt.length) * 100) : 0;

    // attendance trend last 6 recorded days
    const dates = Array.from(new Set(db.attendance.map((a) => a.date))).sort();
    const trend = dates.slice(-6).map((d) => {
      const recs = db.attendance.filter((a) => a.date === d);
      const present = recs.filter((a) => a.status === "Present").length;
      return { label: d.slice(5), value: recs.length ? Math.round((present / recs.length) * 100) : 0 };
    });

    // academic performance: avg % per exam
    const perf = db.exams.filter((e) => e.status === "Completed").map((e) => {
      const ms = db.marks.filter((m) => m.examId === e.id);
      const avg = ms.length ? Math.round((ms.reduce((a, m) => a + m.score, 0) / ms.length / e.maxMarks) * 100) : 0;
      const cn2 = db.classes.find((c) => c.id === e.classId);
      return { label: e.name + (cn2 ? " " + cn2.name.replace("Class ", "") + cn2.section : ""), value: avg };
    });

    const feeTotal = db.fees.reduce((a, f) => a + f.amount, 0);
    const feePaid = db.fees.reduce((a, f) => a + f.paid, 0);
    const upcomingExams = db.exams.filter((e) => e.status === "Upcoming").sort((a, b) => a.date.localeCompare(b.date));

    // per-class attendance today (for bar chart)
    const byClass = db.classes.map((c) => {
      const recs = todayAtt.filter((a) => a.classId === c.id);
      const present = recs.filter((a) => a.status === "Present").length;
      return { label: c.name.replace("Class ", "C") + c.section, value: recs.length ? Math.round((present / recs.length) * 100) : 0 };
    });

    return {
      students: db.students.filter((s) => s.status === "Active").length,
      teachers: db.staff.filter((s) => s.status === "Active").length,
      classes: db.classes.length,
      attPct, markedToday: todayAtt.length > 0,
      trend, perf, byClass,
      feeTotal, feePaid, feePending: feeTotal - feePaid,
      upcomingExams: upcomingExams.slice(0, 4),
      activities: db.activities.slice(0, 6),
    };
  }, [db]);

  const kpis = [
    { icon: Users, label: "Total Students", value: String(data.students), delta: "+4 this term", tone: "text-brand-strong bg-brand/15 ring-brand/30", to: "/students" },
    { icon: GraduationCap, label: "Total Teachers", value: String(data.teachers), delta: "All departments", tone: "text-purple-400 bg-purple-500/15 ring-purple-500/30", to: "/teachers" },
    { icon: School, label: "Total Classes", value: String(data.classes), delta: "6 → 12 grades", tone: "text-blue-400 bg-blue-500/15 ring-blue-500/30", to: "/classes" },
    { icon: ClipboardCheck, label: "Today's Attendance", value: data.markedToday ? data.attPct + "%" : "Not marked", delta: data.markedToday ? "marked today" : "mark now", tone: "text-emerald-400 bg-emerald-500/15 ring-emerald-500/30", to: "/attendance" },
  ];

  const quickActions = [
    { to: "/students", label: "Add Student", icon: UserPlus, show: can("/students") },
    { to: "/attendance", label: "Mark Attendance", icon: ClipboardCheck, show: can("/attendance") },
    { to: "/fees", label: "Collect Fees", icon: Rupee, show: can("/fees") },
    { to: "/notices", label: "Send Notice", icon: Megaphone, show: can("/notices") },
    { to: "/exams", label: "Schedule Exam", icon: FileSpreadsheet, show: can("/exams") },
    { to: "/reports", label: "View Reports", icon: TrendingUp, show: can("/reports") },
  ].filter((a) => a.show);

  return (
    <div className="space-y-5">
      {/* welcome banner */}
      <section className="relative overflow-hidden rounded-2xl border border-brand/25 bg-[#0c0507] px-6 py-7 sm:px-8 animate-fade-up">
        <div className="pointer-events-none absolute inset-0" style={{
          background: "radial-gradient(720px 260px at 85% 55%, rgba(242,13,24,0.30), transparent 62%), radial-gradient(520px 220px at 12% -30%, rgba(242,13,24,0.20), transparent 60%)",
        }} />
        <div className="grid-pattern pointer-events-none absolute inset-0 opacity-40 [mask-image:radial-gradient(600px_300px_at_80%_50%,black,transparent)]" />
        <RedGlobe className="absolute -right-4 top-1/2 hidden h-[190%] w-auto -translate-y-1/2 opacity-90 animate-breathe sm:block [mask-image:linear-gradient(to_left,black_55%,transparent_96%)]" />
        <div className="relative max-w-xl">
          <span className="inline-flex items-center gap-2 rounded-full bg-brand/15 px-3.5 py-1.5 text-xs font-semibold text-brand-strong ring-1 ring-brand/30">
            <span className="h-1.5 w-1.5 animate-pulse-dot rounded-full bg-brand-strong" />
            {db.school.name} · {db.school.academicYear}
          </span>
          <h1 className="mt-4 font-display text-[26px] font-extrabold leading-tight tracking-tight text-white sm:text-[32px]">
            Welcome Back, <span className="text-brand-strong text-glow">{user?.name.split(" ")[0]}</span>! 👋
          </h1>
          <p className="mt-2 text-sm text-muted sm:text-[15px]">
            {user?.role} · Manage your school efficiently with G∞ Solutions
          </p>
        </div>
      </section>

      {/* KPI cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((k, i) => (
          <Link key={k.label} to={k.to} className="card group relative overflow-hidden p-5 transition-all duration-300 hover:-translate-y-1 hover:border-brand/30 animate-fade-up" style={{ animationDelay: `${i * 80}ms` }}>
            <div className="flex items-center gap-4">
              <span className={cn("flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ring-1 transition-transform duration-300 group-hover:scale-110", k.tone)}>
                <k.icon className="h-5 w-5" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-display text-[22px] font-bold leading-tight tracking-tight text-white">{k.value}</p>
                <p className="truncate text-xs text-muted">{k.label}</p>
              </div>
            </div>
            <p className="mt-3 inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-400">
              <TrendingUp className="h-3 w-3" /> {k.delta}
            </p>
          </Link>
        ))}
      </div>

      {/* fees + attendance charts */}
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="card p-5 animate-fade-up lg:col-span-2" style={{ animationDelay: "160ms" }}>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="flex items-center gap-2.5 font-display text-base font-bold text-white">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand/15 text-brand-strong ring-1 ring-brand/30">
                <Activity className="h-4 w-4" />
              </span>
              School Analytics
            </h2>
            <span className="rounded-lg border border-line bg-surface-2/70 px-3 py-1.5 text-xs font-semibold text-muted">Last 6 school days</span>
          </div>
          <div className="grid gap-6 lg:grid-cols-2">
            <div>
              <p className="mb-2 text-xs font-bold uppercase tracking-wider text-muted">Attendance %</p>
              <ResponsiveContainer width="100%" height={200}>
                <AreaChart data={data.trend} margin={{ top: 5, right: 5, bottom: 0, left: -22 }}>
                  <defs>
                    <linearGradient id="attFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#f20d18" stopOpacity={0.3} />
                      <stop offset="100%" stopColor="#f20d18" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--line)" vertical={false} />
                  <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fontSize: 10, fill: "var(--fg-muted)" }} />
                  <YAxis domain={[0, 100]} tickLine={false} axisLine={false} tick={{ fontSize: 10, fill: "var(--fg-muted)" }} />
                  <Tooltip contentStyle={tooltipCls} formatter={(v) => [v + "%", "Present"]} />
                  <Area type="monotone" dataKey="value" stroke="#f20d18" strokeWidth={2.5} fill="url(#attFill)" dot={{ r: 3, fill: "#f20d18" }} animationDuration={1100} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            <div>
              <p className="mb-2 text-xs font-bold uppercase tracking-wider text-muted">Exam performance (avg %)</p>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={data.perf} margin={{ top: 5, right: 5, bottom: 0, left: -22 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--line)" vertical={false} />
                  <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fontSize: 10, fill: "var(--fg-muted)" }} />
                  <YAxis domain={[0, 100]} tickLine={false} axisLine={false} tick={{ fontSize: 10, fill: "var(--fg-muted)" }} />
                  <Tooltip contentStyle={tooltipCls} formatter={(v) => [v + "%", "Average"]} cursor={{ fill: "rgba(242,13,24,0.08)" }} />
                  <Bar dataKey="value" fill="#f20d18" radius={[6, 6, 0, 0]} animationDuration={1100} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* fee collection card */}
        <div className="card p-5 animate-fade-up" style={{ animationDelay: "220ms" }}>
          <h2 className="flex items-center gap-2.5 font-display text-base font-bold text-white">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand/15 text-brand-strong ring-1 ring-brand/30">
              <IndianRupee className="h-4 w-4" />
            </span>
            Fee Collection
          </h2>
          <div className="mt-4 space-y-4">
            {[
              { l: "Collected", v: data.feePaid, tone: "text-emerald-400" },
              { l: "Pending", v: data.feePending, tone: "text-amber-400" },
              { l: "Total Billed", v: data.feeTotal, tone: "text-foreground" },
            ].map((r) => (
              <div key={r.l} className="flex items-center justify-between rounded-xl border border-line bg-surface-2/40 px-4 py-3">
                <span className="text-sm text-muted">{r.l}</span>
                <span className={cn("font-display text-lg font-bold", r.tone)}>{inr(r.v)}</span>
              </div>
            ))}
            <div>
              <div className="mb-1.5 flex justify-between text-xs text-muted">
                <span>Collection progress</span>
                <span>{data.feeTotal ? Math.round((data.feePaid / data.feeTotal) * 100) : 0}%</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-surface-2">
                <div className="h-full rounded-full bg-gradient-to-r from-brand to-[#ff4d55] glow-red-sm transition-all duration-1000"
                  style={{ width: (data.feeTotal ? Math.round((data.feePaid / data.feeTotal) * 100) : 0) + "%" }} />
              </div>
            </div>
            {can("/fees") && (
              <Link to="/fees" className="flex items-center justify-center gap-1.5 rounded-xl border border-line bg-surface py-2.5 text-xs font-bold text-foreground transition-all hover:border-brand/40">
                Open Fee Manager <ArrowRight className="h-3 w-3 text-brand-strong" />
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* attendance by class + upcoming exams + quick actions */}
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="card p-5 animate-fade-up" style={{ animationDelay: "280ms" }}>
          <h2 className="flex items-center gap-2.5 font-display text-base font-bold text-white">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand/15 text-brand-strong ring-1 ring-brand/30">
              <ClipboardCheck className="h-4 w-4" />
            </span>
            Today by Class
          </h2>
          <p className="mb-3 mt-1 text-xs text-muted">{data.markedToday ? "Present % per class today" : "Attendance not marked yet today"}</p>
          <ResponsiveContainer width="100%" height={210}>
            <BarChart data={data.byClass} layout="vertical" margin={{ top: 0, right: 10, bottom: 0, left: -10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--line)" horizontal={false} />
              <XAxis type="number" domain={[0, 100]} tickLine={false} axisLine={false} tick={{ fontSize: 10, fill: "var(--fg-muted)" }} />
              <YAxis type="category" dataKey="label" width={52} tickLine={false} axisLine={false} tick={{ fontSize: 10, fill: "var(--fg-muted)" }} />
              <Tooltip contentStyle={tooltipCls} formatter={(v) => [v + "%", "Present"]} cursor={{ fill: "rgba(242,13,24,0.08)" }} />
              <Bar dataKey="value" fill="#f20d18" radius={[0, 6, 6, 0]} animationDuration={1100} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card p-5 animate-fade-up" style={{ animationDelay: "340ms" }}>
          <h2 className="flex items-center gap-2.5 font-display text-base font-bold text-white">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand/15 text-brand-strong ring-1 ring-brand/30">
              <CalendarDays className="h-4 w-4" />
            </span>
            Upcoming Exams
          </h2>
          <ul className="mt-4 space-y-3">
            {data.upcomingExams.length === 0 && <p className="text-sm text-muted">No upcoming exams scheduled.</p>}
            {data.upcomingExams.map((e) => (
              <li key={e.id} className="flex items-center gap-3 rounded-xl border border-line bg-surface-2/40 px-4 py-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-500/10 text-blue-400 ring-1 ring-blue-500/25">
                  <FileSpreadsheet className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-foreground">{e.name}</p>
                  <p className="text-xs text-muted">{db.classes.find((c) => c.id === e.classId)?.name} {db.classes.find((c) => c.id === e.classId)?.section} · {e.date}</p>
                </div>
              </li>
            ))}
          </ul>
          {can("/exams") && (
            <Link to="/exams" className="mt-4 flex items-center justify-center gap-1.5 rounded-xl border border-line bg-surface py-2.5 text-xs font-bold text-foreground transition-all hover:border-brand/40">
              Manage Exams <ArrowRight className="h-3 w-3 text-brand-strong" />
            </Link>
          )}
        </div>

        <div className="card p-5 animate-fade-up" style={{ animationDelay: "400ms" }}>
          <h2 className="flex items-center gap-2.5 font-display text-base font-bold text-white">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand/15 text-brand-strong ring-1 ring-brand/30">
              <ArrowRight className="h-4 w-4" />
            </span>
            Quick Actions
          </h2>
          <div className="mt-4 grid grid-cols-2 gap-3">
            {quickActions.map((a) => (
              <Link key={a.label} to={a.to}
                className="group flex flex-col items-center justify-center gap-2.5 rounded-xl border border-line bg-surface-2/50 p-4 text-center transition-all duration-300 hover:-translate-y-1 hover:border-brand/50 hover:shadow-[0_0_28px_-10px_rgba(242,13,24,0.6)]">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand/15 text-brand-strong ring-1 ring-brand/30 transition-transform duration-300 group-hover:scale-110">
                  <a.icon className="h-5 w-5" />
                </span>
                <span className="text-xs font-semibold text-foreground">{a.label}</span>
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* recent activity */}
      <div className="card p-5 animate-fade-up" style={{ animationDelay: "460ms" }}>
        <h2 className="flex items-center gap-2.5 font-display text-base font-bold text-white">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand/15 text-brand-strong ring-1 ring-brand/30">
            <AlertCircle className="h-4 w-4" />
          </span>
          Recent Activity
        </h2>
        <ul className="mt-4 divide-y divide-line/60">
          {data.activities.map((a, i) => (
            <li key={a.id} className="flex items-center gap-3 py-3 animate-fade-up" style={{ animationDelay: `${500 + i * 60}ms` }}>
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-surface-2 text-brand-strong ring-1 ring-line">
                <Activity className="h-4 w-4" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-foreground">{a.message}</p>
                <p className="text-xs text-muted">{a.actor}</p>
              </div>
              <span className="shrink-0 text-xs text-muted">{timeAgo(a.at)}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}