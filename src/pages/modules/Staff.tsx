import { useMemo, useState } from "react";
import { Briefcase, Wallet, BadgeCheck } from "lucide-react";
import { useStore } from "@/lib/store";
import { toast } from "@/components/toast";
import { PageHeader, DataTable, SearchBox, Select, StatusChip, ExportBtn, exportCsv } from "@/components/crud";
import { inr } from "@/lib/utils";
import { thisMonth } from "@/lib/payroll";

export default function Staff() {
  const { db, update } = useStore();
  const [q, setQ] = useState("");
  const [deptF, setDeptF] = useState("all");
  const [paid, setPaid] = useState<Record<string, boolean>>({});

  const depts = useMemo(() => Array.from(new Set(db.staff.map((s) => s.department))), [db.staff]);
  const rows = useMemo(() => {
    const s = q.trim().toLowerCase();
    return db.staff.filter((t) => (deptF === "all" || t.department === deptF) && (!s || t.name.toLowerCase().includes(s) || t.designation.toLowerCase().includes(s)));
  }, [db.staff, q, deptF]);

  const monthlyTotal = db.staff.filter((s) => s.status === "Active").reduce((a, s) => a + s.salary, 0);
  const paidCount = Object.values(paid).filter(Boolean).length;

  function runPayroll(name: string, salary: number, id: string) {
    if (paid[id]) return;
    update(() => {}, { type: "staff", message: `Payroll processed: ${inr(salary)} paid to ${name} for ${thisMonth()}` });
    setPaid((p) => ({ ...p, [id]: true }));
    toast("success", inr(salary) + " salary processed for " + name + " (" + thisMonth() + ").");
  }

  return (
    <div>
      <PageHeader icon={Briefcase} title="Staff & Payroll" subtitle="Staff records and monthly payroll" />

      <div className="mb-5 grid gap-4 sm:grid-cols-3">
        {[
          { l: "Active Staff", v: String(db.staff.filter((s) => s.status === "Active").length), tone: "text-foreground" },
          { l: "Monthly Payroll", v: inr(monthlyTotal), tone: "text-brand-strong" },
          { l: "Processed This Month", v: paidCount + " / " + db.staff.length, tone: "text-emerald-400" },
        ].map((k, i) => (
          <div key={k.l} className="card p-5 animate-fade-up" style={{ animationDelay: `${i * 70}ms` }}>
            <p className="text-xs font-semibold uppercase tracking-wider text-muted">{k.l}</p>
            <p className={"mt-1 font-display text-2xl font-extrabold " + k.tone}>{k.v}</p>
          </div>
        ))}
      </div>

      <div className="mb-4 flex flex-wrap items-center gap-3 animate-fade-up">
        <SearchBox value={q} onChange={setQ} placeholder="Search staff…" />
        <Select label="Department" value={deptF} onChange={setDeptF} options={[{ value: "all", label: "All departments" }, ...depts.map((d) => ({ value: d, label: d }))]} />
        <div className="flex-1" />
        <ExportBtn onClick={() => exportCsv("payroll.csv", rows.map((r) => ({ name: r.name, department: r.department, designation: r.designation, salary: r.salary, status: r.status, processed: paid[r.id] ? "Yes" : "No" })))} />
      </div>

      <DataTable
        rows={rows}
        columns={[
          { key: "name", label: "Staff", render: (s) => <span><span className="block font-semibold">{s.name}</span><span className="block text-xs text-muted">{s.email}</span></span> },
          { key: "dept", label: "Department", render: (s) => <span>{s.department}</span> },
          { key: "desig", label: "Designation", render: (s) => <span>{s.designation}</span> },
          { key: "salary", label: "Salary", render: (s) => <span className="font-bold text-brand-strong">{inr(s.salary)}</span> },
          { key: "status", label: "Status", render: (s) => <StatusChip status={s.status} /> },
          { key: "payroll", label: "Payroll", className: "text-right", render: (s) => paid[s.id] ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-3 py-1.5 text-xs font-bold text-emerald-400 ring-1 ring-emerald-500/25"><BadgeCheck className="h-3.5 w-3.5" /> Paid</span>
          ) : (
            <button onClick={() => runPayroll(s.name, s.salary, s.id)} disabled={s.status !== "Active"}
              className="inline-flex items-center gap-1.5 rounded-lg bg-brand px-3 py-1.5 text-xs font-bold text-white transition-all hover:bg-brand-strong disabled:opacity-40">
              <Wallet className="h-3.5 w-3.5" /> Process
            </button>
          ) },
        ]}
      />
    </div>
  );
}