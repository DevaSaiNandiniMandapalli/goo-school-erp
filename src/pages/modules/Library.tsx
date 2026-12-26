import { useMemo, useState } from "react";
import { Library as LibIcon, Plus, Pencil, Trash2, BookUp, BookDown, Save } from "lucide-react";
import { useStore, type BookRec } from "@/lib/store";
import { toast } from "@/components/toast";
import { PageHeader, DataTable, Modal, Field, PrimaryBtn, GhostBtn, Select, SearchBox, inputCls } from "@/components/crud";
import { todayISO, formatDate } from "@/lib/utils";

const blank: BookRec = { id: "", title: "", author: "", category: "Fiction", copies: 1, issued: [] };

export default function Library() {
  const { db, update, user } = useStore();
  const canManage = user?.role === "Super Admin" || user?.role === "School Admin" || user?.role === "Principal" || user?.role === "Teacher";
  const [q, setQ] = useState("");
  const [draft, setDraft] = useState<BookRec | null>(null);
  const [issueFor, setIssueFor] = useState<BookRec | null>(null);
  const [issueStudent, setIssueStudent] = useState("");
  const [returnFor, setReturnFor] = useState<BookRec | null>(null);
  const [returnStudent, setReturnStudent] = useState("");

  const rows = useMemo(() => {
    const s = q.trim().toLowerCase();
    return db.books.filter((b) => !s || b.title.toLowerCase().includes(s) || b.author.toLowerCase().includes(s) || b.category.toLowerCase().includes(s));
  }, [db.books, q]);

  function save() {
    if (!draft) return;
    if (draft.title.trim().length < 2) { toast("error", "Enter the book title."); return; }
    if (draft.copies < 1) { toast("error", "Copies must be at least 1."); return; }
    if (draft.id) {
      update((d) => { const i = d.books.findIndex((x) => x.id === draft.id); if (i >= 0) d.books[i] = draft; }, { type: "library", message: "Updated book: " + draft.title });
      toast("success", "Book updated.");
    } else {
      update((d) => { d.books.push({ ...draft, id: "bk" + Date.now().toString(36) }); }, { type: "library", message: "Book added to library: " + draft.title });
      toast("success", "\"" + draft.title + "\" added to the library.");
    }
    setDraft(null);
  }

  function issue() {
    if (!issueFor || !issueStudent) { toast("error", "Select a student."); return; }
    if (issueFor.issued.length >= issueFor.copies) { toast("error", "No copies available — all " + issueFor.copies + " are issued."); return; }
    const student = db.students.find((s) => s.id === issueStudent);
    update((d) => {
      const b = d.books.find((x) => x.id === issueFor.id);
      if (b) b.issued.push({ studentId: issueStudent, date: todayISO() });
    }, { type: "library", message: `Book issued: ${issueFor.title} to ${student?.name}` });
    toast("success", "\"" + issueFor.title + "\" issued to " + student?.name + ".");
    setIssueFor(null); setIssueStudent("");
  }

  function returnBook() {
    if (!returnFor || !returnStudent) { toast("error", "Select a student."); return; }
    const student = db.students.find((s) => s.id === returnStudent);
    update((d) => {
      const b = d.books.find((x) => x.id === returnFor.id);
      if (b) b.issued = b.issued.filter((i) => i.studentId !== returnStudent);
    }, { type: "library", message: `Book returned: ${returnFor.title} from ${student?.name}` });
    toast("success", "\"" + returnFor.title + "\" returned by " + student?.name + ".");
    setReturnFor(null); setReturnStudent("");
  }

  function remove(b: BookRec) {
    if (b.issued.length > 0) { toast("error", "All copies must be returned before removing this book."); return; }
    if (!window.confirm("Remove \"" + b.title + "\" from the catalogue?")) return;
    update((d) => { d.books = d.books.filter((x) => x.id !== b.id); }, { type: "library", message: "Removed book: " + b.title });
    toast("success", "Book removed.");
  }

  const studentName = (id: string) => db.students.find((s) => s.id === id)?.name ?? "—";

  return (
    <div>
      <PageHeader icon={LibIcon} title="Library" subtitle="Catalogue, issue and return management"
        action={canManage ? <PrimaryBtn onClick={() => setDraft({ ...blank })}><Plus className="h-4 w-4" /> Add Book</PrimaryBtn> : undefined} />

      <div className="mb-4 animate-fade-up"><SearchBox value={q} onChange={setQ} placeholder="Search title, author, category…" /></div>

      <DataTable
        rows={rows}
        columns={[
          { key: "title", label: "Book", render: (b) => <span><span className="block font-semibold">{b.title}</span><span className="block text-xs text-muted">{b.author}</span></span> },
          { key: "cat", label: "Category", render: (b) => <span className="rounded-full bg-surface-2 px-2.5 py-0.5 text-[11px] font-semibold text-muted ring-1 ring-line">{b.category}</span> },
          { key: "copies", label: "Copies", render: (b) => <span>{b.copies}</span> },
          { key: "avail", label: "Available", render: (b) => <span className={b.copies - b.issued.length > 0 ? "font-bold text-emerald-400" : "font-bold text-danger"}>{b.copies - b.issued.length}</span> },
          { key: "issuedList", label: "Issued to", render: (b) => b.issued.length === 0 ? <span className="text-xs text-muted">—</span> : <span className="flex flex-wrap gap-1">{b.issued.map((i) => <span key={i.studentId} className="rounded-full bg-brand/10 px-2 py-0.5 text-[10px] font-semibold text-brand-strong ring-1 ring-brand/25">{studentName(i.studentId)} · {formatDate(i.date)}</span>)}</span> },
          ...(canManage ? [{
            key: "act", label: "", className: "text-right", render: (b: BookRec) => (
              <span className="flex justify-end gap-1.5">
                <button onClick={() => { setIssueFor(b); setIssueStudent(""); }} aria-label={"Issue " + b.title} className="rounded-lg p-2 text-muted transition-colors hover:bg-emerald-500/10 hover:text-emerald-400"><BookUp className="h-4 w-4" /></button>
                <button onClick={() => { setReturnFor(b); setReturnStudent(b.issued[0]?.studentId ?? ""); }} disabled={b.issued.length === 0} aria-label={"Return " + b.title} className="rounded-lg p-2 text-muted transition-colors hover:bg-brand/10 hover:text-brand-strong disabled:opacity-30"><BookDown className="h-4 w-4" /></button>
                <button onClick={() => setDraft(b)} aria-label={"Edit " + b.title} className="rounded-lg p-2 text-muted transition-colors hover:bg-brand/10 hover:text-brand-strong"><Pencil className="h-4 w-4" /></button>
                <button onClick={() => remove(b)} aria-label={"Remove " + b.title} className="rounded-lg p-2 text-muted transition-colors hover:bg-danger/10 hover:text-danger"><Trash2 className="h-4 w-4" /></button>
              </span>
            ),
          }] : []),
        ]}
      />

      <Modal open={!!issueFor} onClose={() => setIssueFor(null)} title={issueFor ? "Issue \"" + issueFor.title + "\"" : ""}>
        <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); issue(); }}>
          <Field label="Student">
            <Select label="Student" value={issueStudent} onChange={setIssueStudent} options={[{ value: "", label: "Select student…" }, ...db.students.filter((s) => s.status === "Active").map((s) => ({ value: s.id, label: s.name + " (" + s.admNo + ")" }))]} />
          </Field>
          <div className="flex justify-end gap-3"><GhostBtn onClick={() => setIssueFor(null)}>Cancel</GhostBtn><PrimaryBtn type="submit"><BookUp className="h-4 w-4" /> Issue Book</PrimaryBtn></div>
        </form>
      </Modal>

      <Modal open={!!returnFor} onClose={() => setReturnFor(null)} title={returnFor ? "Return \"" + returnFor.title + "\"" : ""}>
        <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); returnBook(); }}>
          <Field label="Student">
            <Select label="Student" value={returnStudent} onChange={setReturnStudent} options={returnFor?.issued.map((i) => ({ value: i.studentId, label: studentName(i.studentId) + " · issued " + formatDate(i.date) })) ?? []} />
          </Field>
          <div className="flex justify-end gap-3"><GhostBtn onClick={() => setReturnFor(null)}>Cancel</GhostBtn><PrimaryBtn type="submit"><BookDown className="h-4 w-4" /> Confirm Return</PrimaryBtn></div>
        </form>
      </Modal>

      <Modal open={!!draft} onClose={() => setDraft(null)} title={draft?.id ? "Edit Book" : "Add Book"}>
        {draft && (
          <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); save(); }}>
            <Field label="Title"><input className={inputCls} value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} /></Field>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Author"><input className={inputCls} value={draft.author} onChange={(e) => setDraft({ ...draft, author: e.target.value })} /></Field>
              <Field label="Category"><input className={inputCls} value={draft.category} onChange={(e) => setDraft({ ...draft, category: e.target.value })} /></Field>
            </div>
            <Field label="Copies"><input type="number" min={1} className={inputCls} value={draft.copies} onChange={(e) => setDraft({ ...draft, copies: Math.max(1, Number(e.target.value)) })} /></Field>
            <div className="flex justify-end gap-3"><GhostBtn onClick={() => setDraft(null)}>Cancel</GhostBtn><PrimaryBtn type="submit"><Save className="h-4 w-4" /> {draft.id ? "Save Changes" : "Add Book"}</PrimaryBtn></div>
          </form>
        )}
      </Modal>
    </div>
  );
}