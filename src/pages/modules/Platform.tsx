import { useMemo } from "react";
import { Building2, Users, IndianRupee, TrendingUp, Sparkles, ArrowUpRight } from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from "recharts";
import { PageHeader, DataTable, StatusChip, Avatar } from "@/components/crud";
import { inr } from "@/lib/utils";

const tooltipCls = { borderRadius: 12, border: "1px solid var(--line)", background: "var(--surface)", fontSize: 12, color: "var(--fg)", boxShadow: "0 8px 24px rgba(0,0,0,0.35)" };

/** Illustrative platform metrics for the Super Admin console (demo data). */
const REVENUE = [
  { m: "Jan", v: 42 }, { m: "Feb", v: 48 }, { m: "Mar", v: 53 }, { m: "Apr", v: 58 },
  { m: "May", v: 63 }, { m: "Jun", v: 61 }, { m: "Jul", v: 68 }, { m: "Aug", v: 74 },
  { m: "Sep", v: 79 }, { m: "Oct", v: 83 }, { m: "Nov", v: 88 }, { m: "Dec", v: 94 },
];
const PLANS = [
  { name: "Starter", value: 318, color: "#6366f1" },
  { name: "Growth", value: 142, color: "#f20d18" },
  { name: "Enterprise", value: 40, color: "#10b981" },
];
const SUBS = [
  { id: "s1", school: "Sunrise Public School", city: "Hyderabad", plan: "Growth", seats: 850, mrr: 24000, status: "Active", renewal: "2027-02-14" },
  { id: "s2", school: "Green Valley International", city: "Bengaluru", plan: "Enterprise", seats: 2200, mrr: 78000, status: "Active", renewal: "2027-01-30" },
  { id: "s3", school: "Little Stars Academy", city: "Pune", plan: "Starter", seats: 240, mrr: 6000, status: "Active", renewal: "2027-03-05" },
  { id: "s4", school: "Nalanda Model School", city: "Chennai", plan: "Growth", seats: 960, mrr: 28000, status: "Active", renewal: "2027-01-12" },
  { id: "s5", school: "Crescent English High", city: "Mumbai", plan: "Starter", seats: 310, mrr: 7500, status: "Trial", renewal: "2026-12-31" },
  { id: "s6", school: "Heritage Vidyala", city: "Kochi", plan: "Growth", seats: 780, mrr: 22000, status: "Active", renewal: "2027-04-19" },
  { id: "s7", school: "Silver Oak Public School", city: "Delhi", plan: "Enterprise", seats: 1850, mrr: 66000, status: "Active", renewal: "2027-02-02" },
  { id: "s8", school: "Blue Ridge High", city: "Manali", plan: "Starter", seats: 190, mrr: 4800, status: "Trial", renewal: "2027-01-08" },
  { id: "s9", school: "Nova Science Academy", city: "Vizag", plan: "Growth", seats: 640, mrr: 19000, status: "Active", renewal: "2027-03-27" },
  { id: "s10", school: "Rosewood Convent", city: "Nagpur", plan: "Starter", seats: 275, mrr: 6900, status: "Active", renewal: "2027-05-11" },
  { id: "s11", school: "Skyline International", city: "Jaipur", plan: "Enterprise", seats: 2400, mrr: 84000, status: "Active", renewal: "2027-01-21" },
  { id: "s12", school: "Riverdale Public School", city: "Ahmedabad", plan: "Growth", seats: 720, mrr: 21000, status: "Churned", renewal: "—" },
];

export default function Platform() {
  const mrr = SUBS.filter((s) => s.status !== "Churned").reduce((a, s) => a + s.mrr, 0);
  const schools = PLANS.reduce((a, p) => a + p.value, 0);

  return (
    <div>
      <PageHeader icon={Building2} title="Platform Console" subtitle="Multi-school overview for the G∞ Solutions platform"
        action={<span className="rounded-full bg-info/10 px-3 py-1.5 text-[11px] font-bold text-info ring-1 ring-info/25">Illustrative demo metrics</span>} />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { icon: Building2, label: "Schools onboarded", v: schools + "+", sub: PLANS[1].value + " on Growth", tone: "text-foreground" },
          { icon: Users, label: "Active students", v: "1M+", sub: "across all subscriptions", tone: "text-brand-strong" },
          { icon: IndianRupee, label: "Monthly recurring revenue", v: inr(mrr), sub: "↑ 12% vs last month", tone: "text-emerald-400" },
          { icon: TrendingUp, label: "Net revenue retention", v: "112%", sub: "churn 1.8% monthly", tone: "text-info" },
        ].map((k, i) => (
          <div key={k.label} className="card p-5 transition-all hover:-translate-y-1 animate-fade-up" style={{ animationDelay: `${i * 70}ms` }}>
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand/15 text-brand-strong ring-1 ring-brand/30"><k.icon className="h-5 w-5" /></span>
            <p className="mt-3 text-xs font-semibold uppercase tracking-wider text-muted">{k.label}</p>
            <p className={"animate-count-pop mt-1 font-display text-2xl font-extrabold " + k.tone}>{k.v}</p>
            <p className="mt-0.5 text-xs text-muted">{k.sub}</p>
          </div>
        ))}
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[1.5fr_1fr]">
        <div className="card p-5 animate-fade-up" style={{ animationDelay: "120ms" }}>
          <h2 className="font-display text-base font-bold text-white">Platform revenue (₹ lakh / month)</h2>
          <ResponsiveContainer width="100%" height={270}>
            <AreaChart data={REVENUE} margin={{ top: 16, right: 10, bottom: 0, left: -18 }}>
              <defs>
                <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#f20d18" stopOpacity={0.35} />
                  <stop offset="100%" stopColor="#f20d18" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--line)" vertical={false} />
              <XAxis dataKey="m" tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: "var(--fg-muted)" }} />
              <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: "var(--fg-muted)" }} />
              <Tooltip contentStyle={tooltipCls} formatter={(v) => ["₹" + v + " L", "Revenue"]} />
              <Area type="monotone" dataKey="v" stroke="#f20d18" strokeWidth={2.5} fill="url(#revGrad)" animationDuration={1100} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="card p-5 animate-fade-up" style={{ animationDelay: "180ms" }}>
          <h2 className="font-display text-base font-bold text-white">Plan mix</h2>
          <ResponsiveContainer width="100%" height={270}>
            <PieChart>
              <Pie data={PLANS} dataKey="value" nameKey="name" innerRadius={62} outerRadius={92} paddingAngle={4} strokeWidth={0} animationDuration={1100}>
                {PLANS.map((p) => <Cell key={p.name} fill={p.color} />)}
              </Pie>
              <Tooltip contentStyle={tooltipCls} formatter={(v, name) => [v + " schools", name]} />
              <Legend wrapperStyle={{ fontSize: 12, color: "var(--fg-muted)" }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="mt-4 animate-fade-up" style={{ animationDelay: "240ms" }}>
        <h2 className="mb-3 font-display text-base font-bold text-white">Recent subscriptions</h2>
        <DataTable
          rows={SUBS}
          columns={[
            { key: "school", label: "School", sortValue: (s) => s.school, render: (s) => (
              <span className="flex items-center gap-2.5">
                <Avatar name={s.school} size={30} />
                <span><span className="block font-semibold">{s.school}</span><span className="block text-xs text-muted">{s.city}</span></span>
              </span>
            ) },
            { key: "plan", label: "Plan", render: (s) => <span className="rounded-full bg-surface-2 px-2.5 py-0.5 text-[11px] font-bold text-muted ring-1 ring-line">{s.plan}</span> },
            { key: "seats", label: "Seats" },
            { key: "mrr", label: "MRR", render: (s) => <span className="font-bold text-brand-strong">{inr(s.mrr)}</span> },
            { key: "status", label: "Status", render: (s) => <StatusChip status={s.status === "Churned" ? "Rejected" : s.status === "Trial" ? "Pending" : "Active"} /> },
            { key: "renewal", label: "Renews", render: (s) => <span className="text-xs text-muted">{s.renewal}</span> },
          ]}
        />
      </div>

      <div className="card mt-4 flex items-center gap-3 p-4 animate-fade-up" style={{ animationDelay: "300ms" }}>
        <Sparkles className="h-5 w-5 shrink-0 text-brand-strong" />
        <p className="text-xs leading-relaxed text-muted">
          These platform metrics are <span className="font-semibold text-foreground">illustrative demo data</span> for the Super Admin console. Connect the production billing backend to see live subscription and revenue analytics here.
        </p>
        <ArrowUpRight className="ml-auto h-4 w-4 shrink-0 text-muted" />
      </div>
    </div>
  );
}