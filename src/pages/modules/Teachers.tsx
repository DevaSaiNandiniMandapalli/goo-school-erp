import { useMemo, useState } from "react";
import { GraduationCap, Pencil, Trash2, Plus, Save } from "lucide-react";
import { useStore, type StaffRec } from "@/lib/store";
import { toast } from "@/components/toast";
import { PageHeader, DataTable, Modal, SearchBox, Select, Field, PrimaryBtn, GhostBtn, StatusChip, ExportBtn, exportCsv, inputCls, Avatar } from "@/components/crud";
import { SUBJECT_LIST } from "@/lib/schoolSeed";
import { cn } from "@/lib/utils";

const blank: StaffRec = { id: "", name: "", email: "", phone: "", department: "Mathematics", designation: "Teacher", subjects: [], joinedAt: new Date().toISOString().slice(0, 10), salary: 40000, status: "Active" };

export default function Teachers() {
  const { db, update } = useStore();
  const [q, setQ] = useState("");
  const [deptF, setDeptF] = useState("all");
  const [draft, setDraft] = useState<StaffRec | null>(null);

  const depts = useMemo(() => Array.from(new Set(db.staff.map((s) => s.department))), [db.staff]);
  const rows = useMemo(() => {
    const s = q.trim().toLowerCase();
    return db.staff.filter((t) =>
      (deptF === "all" || t.department === deptF) &&
      (!s || t.name.toLowerCase().includes(s) || t.email.toLowerCase().includes(s) || t.subjects.join(" ").toLowerCase().includes(s)));
  }, [db.staff, q, deptF]);

  function save() {
    if (!draft) return;
    if (draft.name.trim().length < 3) { toast("error", "Name must be at least 3 characters."); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.email)) { toast("error", "Enter a valid email address."); return; }
    if (draft.subjects.length === 0) { toast("error", "Pick at least one subject."); return; }
    if (draft.id) {
      update((d) => { const i = d.staff.findIndex((x) => x.id === draft.id); if (i >= 0) d.staff[i] = draft; }, { type: "staff", message: "Updated teacher profile: " + draft.name });
      toast("success", draft.name + " updated.");
    } else {
      update((d) => { d.staff.push({ ...draft, id: "stf" + Date.now().toString(36) }); }, { type: "staff", message: "New teacher joined: " + draft.name + " (" + draft.department + ")" });
      toast("success", draft.name + " added to " + draft.department + ".");
    }
    setDraft(null);
  }

  function remove(t: StaffRec) {
    if (!window.confirm("Remove " + t.name + " from staff records?")) return;
    update((d) => {
      d.staff = d.staff.filter((x) => x.id !== t.id);
      d.classes.forEach((c) => { if (c.classTeacherId === t.id) c.classTeacherId = d.staff[0]?.id ?? ""; });
      d.timetable = d.timetable.filter((s) => s.teacherId !== t.id);
    }, { type: "staff", message: "Removed teacher: " + t.name });
    toast("success", t.name + " removed.");
  }

  return (
    <div>
      <PageHeader icon={GraduationCap} title="Teacher Management" subtitle="Staff profiles, subjects and departments"
        action={<PrimaryBtn onClick={() => setDraft({ ...blank })}><Plus className="h-4 w-4" /> Add Teacher</PrimaryBtn>} />

      <div className="mb-4 flex flex-wrap items-center gap-3 animate-fade-up">
        <SearchBox value={q} onChange={setQ} placeholder="Search name, email, subject…" />
        <Select label="Department" value={deptF} onChange={setDeptF} options={[{ value: "all", label: "All departments" }, ...depts.map((d) => ({ value: d, label: d }))]} />
        <div className="flex-1" />
        <ExportBtn onClick={() => exportCsv("teachers.csv", rows.map((r) => ({ empId: r.empId ?? "", name: r.name, email: r.email, phone: r.phone, department: r.department, designation: r.designation, qualification: r.qualification ?? "", experience: r.experience ?? "", subjects: r.subjects.join("; "), status: r.status })))} />
      </div>

      <DataTable
        rows={rows}
        columns={[
          { key: "name", label: "Teacher", render: (r) => (
            <span className="flex items-center gap-2.5">
              <Avatar name={r.name} seed={r.id} />
              <span><span className="block font-semibold">{r.name} <span className="ml-1 rounded bg-surface-2 px-1.5 py-0.5 text-[10px] font-bold text-muted ring-1 ring-line">{r.empId}</span></span><span className="block text-xs text-muted">{r.email} · {r.qualification} · {r.experience} yrs exp</span></span>
            </span>
          ) },
          { key: "dept", label: "Department", render: (r) => <span>{r.department}</span> },
          { key: "desig", label: "Designation", render: (r) => <span>{r.designation}</span> },
          { key: "subj", label: "Subjects", render: (r) => <span className="flex flex-wrap gap-1">{r.subjects.map((s) => <span key={s} className="rounded-full bg-brand/10 px-2 py-0.5 text-[11px] font-semibold text-brand-strong ring-1 ring-brand/25">{s}</span>)}</span> },
          { key: "joined", label: "Joined", render: (r) => <span className="text-xs text-muted">{r.joinedAt}</span> },
          { key: "status", label: "Status", render: (r) => <StatusChip status={r.status} /> },
          { key: "act", label: "", className: "text-right", render: (r) => (
            <span className="flex justify-end gap-1.5">
              <button onClick={() => setDraft(r)} aria-label={"Edit " + r.name} className="rounded-lg p-2 text-muted transition-colors hover:bg-brand/10 hover:text-brand-strong"><Pencil className="h-4 w-4" /></button>
              <button onClick={() => remove(r)} aria-label={"Remove " + r.name} className="rounded-lg p-2 text-muted transition-colors hover:bg-danger/10 hover:text-danger"><Trash2 className="h-4 w-4" /></button>
            </span>
          ) },
        ]}
      />

      <Modal open={!!draft} onClose={() => setDraft(null)} title={draft?.id ? "Edit Teacher" : "Add Teacher"} wide>
        {draft && (
          <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); save(); }}>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Full name"><input className={inputCls} value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} /></Field>
              <Field label="Email"><input type="email" className={inputCls} value={draft.email} onChange={(e) => setDraft({ ...draft, email: e.target.value })} /></Field>
              <Field label="Phone"><input className={inputCls} value={draft.phone} onChange={(e) => setDraft({ ...draft, phone: e.target.value })} /></Field>
              <Field label="Department"><input className={inputCls} value={draft.department} onChange={(e) => setDraft({ ...draft, department: e.target.value })} /></Field>
              <Field label="Designation"><input className={inputCls} value={draft.designation} onChange={(e) => setDraft({ ...draft, designation: e.target.value })} /></Field>
              <Field label="Employee ID"><input className={inputCls} value={draft.empId ?? ""} onChange={(e) => setDraft({ ...draft, empId: e.target.value })} placeholder="EMP101" /></Field>
              <Field label="Qualification"><input className={inputCls} value={draft.qualification ?? ""} onChange={(e) => setDraft({ ...draft, qualification: e.target.value })} placeholder="M.Sc Physics" /></Field>
              <Field label="Experience (years)"><input type="number" min={0} className={inputCls} value={draft.experience ?? 0} onChange={(e) => setDraft({ ...draft, experience: Number(e.target.value) })} /></Field>
              <Field label="Monthly salary (₹)"><input type="number" min={0} className={inputCls} value={draft.salary} onChange={(e) => setDraft({ ...draft, salary: Number(e.target.value) })} /></Field>
              <Field label="Joined on"><input type="date" className={inputCls} value={draft.joinedAt} onChange={(e) => setDraft({ ...draft, joinedAt: e.target.value })} /></Field>
              <Field label="Status"><Select label="Status" value={draft.status} onChange={(v) => setDraft({ ...draft, status: v as StaffRec["status"] })} options={[{ value: "Active", label: "Active" }, { value: "On Leave", label: "On Leave" }]} /></Field>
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
              <PrimaryBtn type="submit"><Save className="h-4 w-4" /> {draft.id ? "Save Changes" : "Add Teacher"}</PrimaryBtn>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}