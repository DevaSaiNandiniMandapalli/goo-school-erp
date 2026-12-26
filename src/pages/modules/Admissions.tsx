import { useMemo, useState } from "react";
import { UserPlus, Users, CalendarClock, CheckCircle2, XCircle, Plus, Trash2, ArrowRight } from "lucide-react";
import { useStore, type ApplicationRec } from "@/lib/store";
import { toast } from "@/components/toast";
import { PageHeader, DataTable, Modal, Field, PrimaryBtn, GhostBtn, Select, StatusChip, Avatar, SearchBox, inputCls } from "@/components/crud";
import { formatDate } from "@/lib/utils";

const STAGES = ["Applied", "Interview", "Admitted", "Rejected"] as const;

export default function Admissions() {
  const { db, update } = useStore();
  const [q, setQ] = useState("");
  const [stageF, setStageF] = useState("all");
  const [draft, setDraft] = useState<ApplicationRec | null>(null);

  const rows = useMemo(() => {
    const s = q.trim().toLowerCase();
    return db.applications.filter((a) =>
      (stageF === "all" || a.stage === stageF) &&
      (!s || a.name.toLowerCase().includes(s) || a.parentName.toLowerCase().includes(s)));
  }, [db.applications, q, stageF]);

  const counts = useMemo(() => {
    const c: Record<string, number> = { Applied: 0, Interview: 0, Admitted: 0, Rejected: 0 };
    for (const a of db.applications) c[a.stage]++;
    return c;
  }, [db.applications]);

  function save() {
    if (!draft) return;
    if (draft.name.trim().length < 3) { toast("error", "Applicant name must be at least 3 characters."); return; }
    if (!draft.gradeApplied) { toast("error", "Choose the class applied for."); return; }
    if (!/^\+?[\d\s-]{8,}$/.test(draft.phone)) { toast("error", "Enter a valid contact phone number."); return; }
    update((d) => {
      d.applications.unshift({ ...draft, id: "app" + Date.now().toString(36), appliedOn: new Date().toISOString().slice(0, 10), name: draft.name.trim() });
    }, { type: "admission", message: "New admission enquiry: " + draft.name.trim() + " for " + draft.gradeApplied });
    toast("success", "Application received for " + draft.name.trim() + ".");
    setDraft(null);
  }

  function advance(a: ApplicationRec, stage: ApplicationRec["stage"]) {
    update((d) => {
      const app = d.applications.find((x) => x.id === a.id);
      if (app) app.stage = stage;
    }, { type: "admission", message: `${a.name} moved to ${stage} (${a.gradeApplied})` });
    toast("success", a.name + " → " + stage + ".");
  }

  function convert(a: ApplicationRec) {
    const cls = db.classes.find((c) => c.name + " " + c.section === a.gradeApplied) ?? db.classes[0];
    if (!cls) { toast("error", "Create the class first."); return; }
    const admNo = "ADM" + (2301 + db.students.length);
    update((d) => {
      const maxRoll = Math.max(0, ...d.students.filter((s) => s.classId === cls.id).map((s) => s.rollNo));
      d.students.push({
        id: "stu" + Date.now().toString(36), admNo, name: a.name, gender: "Male", dob: "2015-01-01",
        classId: cls.id, rollNo: maxRoll + 1, parentName: a.parentName, parentPhone: a.phone,
        address: db.school.address, status: "Active", joinedAt: new Date().toISOString().slice(0, 10),
      });
      const app = d.applications.find((x) => x.id === a.id);
      if (app) { app.stage = "Admitted"; app.notes = "Converted to student " + admNo; }
    }, { type: "admission", message: `Admission confirmed: ${a.name} joined ${cls.name} ${cls.section} as ${admNo}` });
    toast("success", a.name + " admitted as " + admNo + ".");
  }

  function remove(a: ApplicationRec) {
    if (!window.confirm("Remove the application for " + a.name + "?")) return;
    update((d) => { d.applications = d.applications.filter((x) => x.id !== a.id); }, { type: "admission", message: "Application withdrawn: " + a.name });
    toast("success", "Application removed.");
  }

  return (
    <div>
      <PageHeader icon={UserPlus} title="Admissions" subtitle="Enquiries, entrance stages and enrolment"
        action={<PrimaryBtn onClick={() => setDraft({ id: "", name: "", gradeApplied: db.classes[0] ? db.classes[0].name + " " + db.classes[0].section : "Class 6", parentName: "", phone: "", stage: "Applied", appliedOn: "" })}><Plus className="h-4 w-4" /> New Enquiry</PrimaryBtn>} />

      <div className="mb-5 grid gap-3 sm:grid-cols-4">
        {([
          ["Applied", Users, "text-info"], ["Interview", CalendarClock, "text-amber-400"],
          ["Admitted", CheckCircle2, "text-emerald-400"], ["Rejected", XCircle, "text-danger"],
        ] as const).map(([stage, Icon, tone], i) => (
          <button key={stage} onClick={() => setStageF(stageF === stage ? "all" : stage)}
            className={"card p-4 text-left transition-all hover:-translate-y-0.5 animate-fade-up " + (stageF === stage ? "border-brand/50" : "")} style={{ animationDelay: `${i * 60}ms` }}>
            <span className="flex items-center justify-between">
              <Icon className={"h-5 w-5 " + tone} />
              <span className="font-display text-xl font-extrabold text-foreground animate-count-pop">{counts[stage]}</span>
            </span>
            <p className="mt-2 text-xs font-semibold uppercase tracking-wider text-muted">{stage}</p>
          </button>
        ))}
      </div>

      <div className="mb-4 flex flex-wrap items-center gap-3 animate-fade-up">
        <SearchBox value={q} onChange={setQ} placeholder="Search applicant or parent…" />
        <Select label="Stage" value={stageF} onChange={setStageF} options={[{ value: "all", label: "All stages" }, ...STAGES.map((s) => ({ value: s, label: s }))]} />
      </div>

      <DataTable
        rows={rows}
        columns={[
          { key: "name", label: "Applicant", sortValue: (a) => a.name, render: (a) => (
            <span className="flex items-center gap-2.5">
              <Avatar name={a.name} size={32} />
              <span><span className="block font-semibold">{a.name}</span><span className="block text-xs text-muted">Parent: {a.parentName}</span></span>
            </span>
          ) },
          { key: "gradeApplied", label: "Class applied" },
          { key: "phone", label: "Contact", render: (a) => <span className="text-xs text-muted">{a.phone}</span> },
          { key: "appliedOn", label: "Applied", sortValue: (a) => a.appliedOn, render: (a) => <span className="text-xs text-muted">{formatDate(a.appliedOn)}</span> },
          { key: "stage", label: "Stage", render: (a) => <StatusChip status={a.stage} /> },
          { key: "notes", label: "Notes", render: (a) => <span className="text-xs text-muted">{a.notes ?? "—"}</span> },
          { key: "act", label: "", className: "text-right", render: (a) => (
            <span className="flex justify-end gap-1.5">
              {a.stage === "Applied" && (
                <button onClick={() => advance(a, "Interview")} className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold text-amber-400 ring-1 ring-amber-500/30 transition-all hover:bg-amber-500/10">
                  <CalendarClock className="h-3.5 w-3.5" /> Interview
                </button>
              )}
              {(a.stage === "Applied" || a.stage === "Interview") && (
                <>
                  <button onClick={() => advance(a, "Admitted")} className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold text-emerald-400 ring-1 ring-emerald-500/30 transition-all hover:bg-emerald-500/10">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Admit
                  </button>
                  <button onClick={() => advance(a, "Rejected")} aria-label={"Reject " + a.name} className="rounded-lg p-2 text-muted transition-colors hover:bg-danger/10 hover:text-danger"><XCircle className="h-4 w-4" /></button>
                </>
              )}
              {a.stage === "Admitted" && !a.notes?.includes("Converted") && (
                <button onClick={() => convert(a)} className="inline-flex items-center gap-1 rounded-lg bg-brand px-2.5 py-1.5 text-xs font-bold text-white transition-all hover:bg-brand-strong">
                  <ArrowRight className="h-3.5 w-3.5" /> Enrol
                </button>
              )}
              <button onClick={() => remove(a)} aria-label={"Remove " + a.name} className="rounded-lg p-2 text-muted transition-colors hover:bg-danger/10 hover:text-danger"><Trash2 className="h-4 w-4" /></button>
            </span>
          ) },
        ]}
      />

      <Modal open={!!draft} onClose={() => setDraft(null)} title="New Admission Enquiry">
        {draft && (
          <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); save(); }}>
            <Field label="Applicant name"><input className={inputCls} value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} placeholder="e.g. Diya Menon" /></Field>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Class applied for">
                <Select label="Class" value={draft.gradeApplied} onChange={(v) => setDraft({ ...draft, gradeApplied: v })}
                  options={db.classes.map((c) => ({ value: c.name + " " + c.section, label: c.name + " " + c.section }))} />
              </Field>
              <Field label="Parent phone"><input className={inputCls} value={draft.phone} onChange={(e) => setDraft({ ...draft, phone: e.target.value })} placeholder="+91 …" /></Field>
            </div>
            <Field label="Parent name"><input className={inputCls} value={draft.parentName} onChange={(e) => setDraft({ ...draft, parentName: e.target.value })} /></Field>
            <div className="flex justify-end gap-3 pt-2">
              <GhostBtn onClick={() => setDraft(null)}>Cancel</GhostBtn>
              <PrimaryBtn type="submit">Record Enquiry</PrimaryBtn>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}