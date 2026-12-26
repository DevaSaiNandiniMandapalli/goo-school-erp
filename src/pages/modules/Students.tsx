import { useMemo, useState } from "react";
import { Users, UserPlus, Pencil, Trash2, Plus } from "lucide-react";
import { useStore, type StudentRec } from "@/lib/store";
import { toast } from "@/components/toast";
import { PageHeader, DataTable, Modal, SearchBox, Select, Field, PrimaryBtn, GhostBtn, StatusChip, ExportBtn, exportCsv, inputCls } from "@/components/crud";
import { initials, avatarColor, cn } from "@/lib/utils";

const blank = (classId: string): StudentRec => ({
  id: "", admNo: "", name: "", gender: "Male", dob: "2015-01-01", classId, rollNo: 1,
  parentName: "", parentPhone: "", address: "", status: "Active", joinedAt: new Date().toISOString().slice(0, 10),
});

export default function Students() {
  const { db, update } = useStore();
  const [q, setQ] = useState("");
  const [classF, setClassF] = useState("all");
  const [statusF, setStatusF] = useState("all");
  const [draft, setDraft] = useState<StudentRec | null>(null);

  const rows = useMemo(() => {
    const s = q.trim().toLowerCase();
    return db.students.filter((st) =>
      (classF === "all" || st.classId === classF) &&
      (statusF === "all" || st.status === statusF) &&
      (!s || st.name.toLowerCase().includes(s) || st.admNo.toLowerCase().includes(s) || st.parentName.toLowerCase().includes(s)),
    );
  }, [db.students, q, classF, statusF]);

  const clsName = (id: string) => {
    const c = db.classes.find((x) => x.id === id);
    return c ? c.name + " " + c.section : "—";
  };

  function save() {
    if (!draft) return;
    if (draft.name.trim().length < 3) { toast("error", "Student name must be at least 3 characters."); return; }
    if (!/^\+?[\d\s-]{8,}$/.test(draft.parentPhone)) { toast("error", "Enter a valid parent phone number."); return; }
    const cls = db.classes.find((c) => c.id === draft.classId);
    if (!cls) { toast("error", "Select a class."); return; }
    if (draft.id) {
      update((d) => { const i = d.students.findIndex((x) => x.id === draft.id); if (i >= 0) d.students[i] = draft; }, { type: "student", message: "Updated student record: " + draft.name });
      toast("success", draft.name + " updated.");
    } else {
      const admNo = draft.admNo.trim() || "ADM" + (2300 + db.students.length + 1);
      const dup = db.students.some((s) => s.admNo === admNo);
      if (dup) { toast("error", "Admission number " + admNo + " already exists."); return; }
      const maxRoll = Math.max(0, ...db.students.filter((s) => s.classId === draft.classId).map((s) => s.rollNo));
      update((d) => {
        d.students.push({ ...draft, id: "stu" + Date.now().toString(36), admNo, rollNo: draft.rollNo || maxRoll + 1 });
      }, { type: "student", message: "New admission: " + draft.name + " joined " + cls.name + " " + cls.section });
      toast("success", draft.name + " admitted to " + cls.name + " " + cls.section + ".");
    }
    setDraft(null);
  }

  function remove(st: StudentRec) {
    if (!window.confirm("Remove " + st.name + " (" + st.admNo + ") and all their attendance/fee records?")) return;
    update((d) => {
      d.students = d.students.filter((x) => x.id !== st.id);
      d.attendance = d.attendance.filter((a) => a.studentId !== st.id);
      d.fees = d.fees.filter((f) => f.studentId !== st.id);
    }, { type: "student", message: "Removed student record: " + st.name });
    toast("success", st.name + " removed.");
  }

  return (
    <div>
      <PageHeader icon={Users} title="Student Management" subtitle="Admissions, profiles and class allocation"
        action={<PrimaryBtn onClick={() => setDraft(blank(db.classes[0]?.id ?? ""))}><Plus className="h-4 w-4" /> New Admission</PrimaryBtn>} />

      <div className="mb-4 flex flex-wrap items-center gap-3 animate-fade-up">
        <SearchBox value={q} onChange={setQ} placeholder="Search name, adm no, parent…" />
        <Select label="Class" value={classF} onChange={setClassF} options={[{ value: "all", label: "All classes" }, ...db.classes.map((c) => ({ value: c.id, label: c.name + " " + c.section }))]} />
        <Select label="Status" value={statusF} onChange={setStatusF} options={[{ value: "all", label: "All statuses" }, { value: "Active", label: "Active" }, { value: "Inactive", label: "Inactive" }]} />
        <div className="flex-1" />
        <ExportBtn onClick={() => exportCsv("students.csv", rows.map((r) => ({ admNo: r.admNo, name: r.name, class: clsName(r.classId), roll: r.rollNo, parent: r.parentName, phone: r.parentPhone, status: r.status })))} />
      </div>

      <DataTable
        rows={rows}
        columns={[
          { key: "admNo", label: "Adm No", render: (r) => <span className="font-mono text-xs text-muted">{r.admNo}</span> },
          { key: "name", label: "Student", render: (r) => (
            <span className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-full text-[10px] font-bold text-white ring-1 ring-white/10" style={{ background: avatarColor(r.id + r.name) }}>{initials(r.name)}</span>
              <span><span className="block font-semibold">{r.name}</span><span className="block text-xs text-muted">{r.gender} · DOB {r.dob}</span></span>
            </span>
          ) },
          { key: "class", label: "Class", render: (r) => <span>{clsName(r.classId)}</span> },
          { key: "roll", label: "Roll", render: (r) => <span>#{r.rollNo}</span> },
          { key: "parent", label: "Parent", render: (r) => <span><span className="block">{r.parentName}</span><span className="block text-xs text-muted">{r.parentPhone}</span></span> },
          { key: "status", label: "Status", render: (r) => <StatusChip status={r.status} /> },
          { key: "act", label: "", className: "text-right", render: (r) => (
            <span className="flex justify-end gap-1.5">
              <button onClick={() => setDraft(r)} aria-label={"Edit " + r.name} className="rounded-lg p-2 text-muted transition-colors hover:bg-brand/10 hover:text-brand-strong"><Pencil className="h-4 w-4" /></button>
              <button onClick={() => remove(r)} aria-label={"Remove " + r.name} className="rounded-lg p-2 text-muted transition-colors hover:bg-danger/10 hover:text-danger"><Trash2 className="h-4 w-4" /></button>
            </span>
          ) },
        ]}
      />

      <Modal open={!!draft} onClose={() => setDraft(null)} title={draft?.id ? "Edit Student" : "New Admission"} wide>
        {draft && (
          <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); save(); }}>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Full name"><input className={inputCls} value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} placeholder="e.g. Aarav Sharma" /></Field>
              <Field label="Admission no (auto if blank)"><input className={inputCls} value={draft.admNo} onChange={(e) => setDraft({ ...draft, admNo: e.target.value })} disabled={!!draft.id} placeholder="ADM2401" /></Field>
              <Field label="Gender"><Select label="Gender" value={draft.gender} onChange={(v) => setDraft({ ...draft, gender: v as StudentRec["gender"] })} options={[{ value: "Male", label: "Male" }, { value: "Female", label: "Female" }]} /></Field>
              <Field label="Date of birth"><input type="date" className={inputCls} value={draft.dob} onChange={(e) => setDraft({ ...draft, dob: e.target.value })} /></Field>
              <Field label="Class">
                <Select label="Class" value={draft.classId} onChange={(v) => setDraft({ ...draft, classId: v })}
                  options={db.classes.map((c) => ({ value: c.id, label: c.name + " " + c.section }))} />
              </Field>
              <Field label="Roll no"><input type="number" min={1} className={inputCls} value={draft.rollNo} onChange={(e) => setDraft({ ...draft, rollNo: Number(e.target.value) })} /></Field>
              <Field label="Parent name"><input className={inputCls} value={draft.parentName} onChange={(e) => setDraft({ ...draft, parentName: e.target.value })} /></Field>
              <Field label="Parent phone"><input className={inputCls} value={draft.parentPhone} onChange={(e) => setDraft({ ...draft, parentPhone: e.target.value })} placeholder="+91 …" /></Field>
            </div>
            <Field label="Address"><input className={inputCls} value={draft.address} onChange={(e) => setDraft({ ...draft, address: e.target.value })} /></Field>
            <Field label="Status"><Select label="Status" value={draft.status} onChange={(v) => setDraft({ ...draft, status: v as StudentRec["status"] })} options={[{ value: "Active", label: "Active" }, { value: "Inactive", label: "Inactive" }]} /></Field>
            <div className="flex justify-end gap-3 pt-2">
              <GhostBtn onClick={() => setDraft(null)}>Cancel</GhostBtn>
              <PrimaryBtn type="submit"><UserPlus className="h-4 w-4" /> {draft.id ? "Save Changes" : "Admit Student"}</PrimaryBtn>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}