import { useMemo, useState } from "react";
import { IndianRupee, Plus, Trash2, Receipt, Wallet } from "lucide-react";
import { useStore, type FeeRec } from "@/lib/store";
import { toast } from "@/components/toast";
import { PageHeader, DataTable, Modal, Field, PrimaryBtn, GhostBtn, Select, StatusChip, SearchBox, ExportBtn, exportCsv, inputCls } from "@/components/crud";
import { cn, inr, todayISO, formatDate } from "@/lib/utils";

const METHODS = ["Online", "Card", "Cash", "UPI", "Cheque"];

export default function Fees() {
  const { db, update, user } = useStore();
  const [q, setQ] = useState("");
  const [classF, setClassF] = useState("all");
  const [statusF, setStatusF] = useState("all");
  const [payFor, setPayFor] = useState<FeeRec | null>(null);
  const [payAmt, setPayAmt] = useState(0);
  const [payMethod, setPayMethod] = useState("Online");
  const [receipt, setReceipt] = useState<FeeRec | null>(null);
  const [draft, setDraft] = useState<FeeRec | null>(null);

  // Parent role sees only their child's fees
  const myStudent = user?.role === "Parent" ? db.students.find((s) => s.id === user.studentId) : null;

  const rows = useMemo(() => {
    const s = q.trim().toLowerCase();
    return db.fees
      .filter((f) => (myStudent ? f.studentId === myStudent.id : true))
      .map((f) => ({ ...f, student: db.students.find((x) => x.id === f.studentId) }))
      .filter((f) => f.student)
      .filter((f) => {
        const status = f.paid >= f.amount ? "Paid" : f.paid > 0 ? "Partial" : "Pending";
        const cOk = classF === "all" || f.student!.classId === classF;
        const sOk = statusF === "all" || status === statusF;
        const qOk = !s || f.student!.name.toLowerCase().includes(s) || f.student!.admNo.toLowerCase().includes(s);
        return cOk && sOk && qOk;
      });
  }, [db.fees, db.students, q, classF, statusF, myStudent]);

  const totals = useMemo(() => {
    const scoped = db.fees.filter((f) => (myStudent ? f.studentId === myStudent.id : true));
    const billed = scoped.reduce((a, f) => a + f.amount, 0);
    const paid = scoped.reduce((a, f) => a + f.paid, 0);
    return { billed, paid, pending: billed - paid };
  }, [db.fees, myStudent]);

  function pay() {
    if (!payFor) return;
    const student = db.students.find((s) => s.id === payFor.studentId);
    const balance = payFor.amount - payFor.paid;
    if (payAmt <= 0) { toast("error", "Enter a payment amount."); return; }
    if (payAmt > balance) { toast("error", "Amount exceeds the pending balance of " + inr(balance) + "."); return; }
    const fullyPaid = payFor.paid + payAmt >= payFor.amount;
    update((d) => {
      const i = d.fees.findIndex((x) => x.id === payFor.id);
      if (i >= 0) d.fees[i] = { ...d.fees[i], paid: d.fees[i].paid + payAmt, method: payMethod, paidAt: todayISO(), receiptNo: d.fees[i].receiptNo ?? "RCPT-" + Math.floor(6000 + Math.random() * 900) };
    }, { type: "fee", message: `Fee payment ${inr(payAmt)} received from ${student?.name} (${payFor.term}, ${payMethod})` });
    toast("success", inr(payAmt) + " recorded" + (fullyPaid ? " — fee fully paid. 🎉" : "."));
    setPayFor(null);
  }

  function addFee() {
    if (!draft) return;
    if (!draft.studentId) { toast("error", "Select a student."); return; }
    if (draft.amount <= 0) { toast("error", "Amount must be positive."); return; }
    update((d) => { d.fees.push({ ...draft, id: "fee" + Date.now().toString(36), paid: 0 }); }, { type: "fee", message: `Fee record created: ${draft.term} ${inr(draft.amount)} for ${db.students.find((s) => s.id === draft.studentId)?.name}` });
    toast("success", "Fee record created.");
    setDraft(null);
  }

  function remove(f: FeeRec) {
    const student = db.students.find((s) => s.id === f.studentId);
    if (!window.confirm("Delete this " + f.term + " fee record for " + student?.name + "?")) return;
    update((d) => { d.fees = d.fees.filter((x) => x.id !== f.id); }, { type: "fee", message: "Fee record deleted for " + student?.name });
    toast("success", "Fee record deleted.");
  }

  const clsName = (id: string) => { const c = db.classes.find((x) => x.id === id); return c ? c.name + " " + c.section : "—"; };

  return (
    <div>
      <PageHeader icon={IndianRupee} title="Fee Management" subtitle={myStudent ? "Fee records for " + myStudent.name : "Fee structures, payments, pending fees and receipts"}
        action={!myStudent ? <PrimaryBtn onClick={() => setDraft({ id: "", studentId: db.students[0]?.id ?? "", term: "Term 3", amount: 12000, paid: 0 })}><Plus className="h-4 w-4" /> New Fee Record</PrimaryBtn> : undefined} />

      <div className="mb-5 grid gap-4 sm:grid-cols-3">
        {[
          { l: "Total Billed", v: inr(totals.billed), tone: "text-foreground" },
          { l: "Collected", v: inr(totals.paid), tone: "text-emerald-400" },
          { l: "Pending", v: inr(totals.pending), tone: "text-amber-400" },
        ].map((k, i) => (
          <div key={k.l} className="card p-5 animate-fade-up" style={{ animationDelay: `${i * 70}ms` }}>
            <p className="text-xs font-semibold uppercase tracking-wider text-muted">{k.l}</p>
            <p className={cn("mt-1 font-display text-2xl font-extrabold", k.tone)}>{k.v}</p>
          </div>
        ))}
      </div>

      {!myStudent && (
        <div className="mb-4 flex flex-wrap items-center gap-3 animate-fade-up">
          <SearchBox value={q} onChange={setQ} placeholder="Search student…" />
          <Select label="Class" value={classF} onChange={setClassF} options={[{ value: "all", label: "All classes" }, ...db.classes.map((c) => ({ value: c.id, label: c.name + " " + c.section }))]} />
          <Select label="Status" value={statusF} onChange={setStatusF} options={[{ value: "all", label: "All statuses" }, { value: "Paid", label: "Paid" }, { value: "Partial", label: "Partial" }, { value: "Pending", label: "Pending" }]} />
          <div className="flex-1" />
          <ExportBtn onClick={() => exportCsv("fees.csv", rows.map((r) => ({ student: r.student?.name, class: clsName(r.student?.classId ?? ""), term: r.term, amount: r.amount, paid: r.paid, balance: r.amount - r.paid, method: r.method ?? "", paidAt: r.paidAt ?? "" })))} />
        </div>
      )}

      <DataTable
        rows={rows}
        columns={[
          { key: "student", label: "Student", render: (f) => <span><span className="block font-semibold">{f.student?.name}</span><span className="block text-xs text-muted">{f.student?.admNo} · {clsName(f.student?.classId ?? "")}</span></span> },
          { key: "term", label: "Term", render: (f) => <span>{f.term}</span> },
          { key: "amount", label: "Amount", render: (f) => <span>{inr(f.amount)}</span> },
          { key: "paid", label: "Paid", render: (f) => <span className="text-emerald-400">{inr(f.paid)}</span> },
          { key: "balance", label: "Balance", render: (f) => <span className={f.amount - f.paid > 0 ? "text-amber-400" : "text-muted"}>{inr(f.amount - f.paid)}</span> },
          { key: "status", label: "Status", render: (f) => <StatusChip status={f.paid >= f.amount ? "Paid" : f.paid > 0 ? "Partial" : "Pending"} /> },
          { key: "act", label: "", className: "text-right", render: (f) => (
            <span className="flex justify-end gap-1.5">
              {f.paid < f.amount && (
                <button onClick={() => { setPayFor(f); setPayAmt(f.amount - f.paid); }} className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold text-brand-strong ring-1 ring-brand/30 transition-all hover:bg-brand/10">
                  <Wallet className="h-3.5 w-3.5" /> Pay
                </button>
              )}
              {f.paid > 0 && (
                <button onClick={() => setReceipt(f)} aria-label="View receipt" className="rounded-lg p-2 text-muted transition-colors hover:bg-brand/10 hover:text-brand-strong"><Receipt className="h-4 w-4" /></button>
              )}
              {!myStudent && f.paid === 0 && (
                <button onClick={() => remove(f)} aria-label="Delete fee record" className="rounded-lg p-2 text-muted transition-colors hover:bg-danger/10 hover:text-danger"><Trash2 className="h-4 w-4" /></button>
              )}
            </span>
          ) },
        ]}
      />

      {/* pay modal */}
      <Modal open={!!payFor} onClose={() => setPayFor(null)} title="Record Payment">
        {payFor && (
          <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); pay(); }}>
            <div className="rounded-xl border border-line bg-surface-2/40 px-4 py-3 text-sm">
              <p className="font-semibold text-foreground">{db.students.find((s) => s.id === payFor.studentId)?.name}</p>
              <p className="mt-0.5 text-muted">{payFor.term} · Balance <span className="font-bold text-amber-400">{inr(payFor.amount - payFor.paid)}</span></p>
            </div>
            <Field label="Amount (₹)"><input type="number" min={1} className={inputCls} value={payAmt} onChange={(e) => setPayAmt(Number(e.target.value))} /></Field>
            <Field label="Method"><Select label="Method" value={payMethod} onChange={setPayMethod} options={METHODS.map((m) => ({ value: m, label: m }))} /></Field>
            <div className="flex justify-end gap-3 pt-2">
              <GhostBtn onClick={() => setPayFor(null)}>Cancel</GhostBtn>
              <PrimaryBtn type="submit"><Wallet className="h-4 w-4" /> Record Payment</PrimaryBtn>
            </div>
          </form>
        )}
      </Modal>

      {/* receipt modal */}
      <Modal open={!!receipt} onClose={() => setReceipt(null)} title="Fee Receipt">
        {receipt && (
          <div className="rounded-2xl border border-brand/25 bg-[#12060a] p-5">
            <div className="flex items-center justify-between border-b border-line pb-3">
              <div>
                <p className="font-display text-sm font-bold text-white">{db.school.name}</p>
                <p className="text-[11px] text-muted">Receipt {receipt.receiptNo}</p>
              </div>
              <Receipt className="h-6 w-6 text-brand-strong" />
            </div>
            <dl className="mt-3 space-y-2 text-sm">
              {[
                ["Student", db.students.find((s) => s.id === receipt.studentId)?.name ?? ""],
                ["Term", receipt.term],
                ["Amount paid", inr(receipt.paid) + " / " + inr(receipt.amount)],
                ["Method", receipt.method ?? "—"],
                ["Paid on", receipt.paidAt ? formatDate(receipt.paidAt) : "—"],
                ["Status", receipt.paid >= receipt.amount ? "PAID" : "PARTIAL"],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between"><dt className="text-muted">{k}</dt><dd className="font-semibold text-foreground">{v}</dd></div>
              ))}
            </dl>
            <p className="mt-3 border-t border-line pt-3 text-center text-[11px] text-muted">Computer generated receipt · {db.school.email}</p>
          </div>
        )}
      </Modal>

      {/* new fee modal */}
      <Modal open={!!draft} onClose={() => setDraft(null)} title="New Fee Record">
        {draft && (
          <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); addFee(); }}>
            <Field label="Student">
              <Select label="Student" value={draft.studentId} onChange={(v) => setDraft({ ...draft, studentId: v })}
                options={db.students.map((s) => ({ value: s.id, label: s.name + " (" + s.admNo + ")" }))} />
            </Field>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Term"><input className={inputCls} value={draft.term} onChange={(e) => setDraft({ ...draft, term: e.target.value })} /></Field>
              <Field label="Amount (₹)"><input type="number" min={1} className={inputCls} value={draft.amount} onChange={(e) => setDraft({ ...draft, amount: Number(e.target.value) })} /></Field>
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <GhostBtn onClick={() => setDraft(null)}>Cancel</GhostBtn>
              <PrimaryBtn type="submit">Create Record</PrimaryBtn>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}