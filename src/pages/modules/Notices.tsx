import { useState } from "react";
import { Megaphone, Plus, Pencil, Trash2, Save } from "lucide-react";
import { useStore, type NoticeRec } from "@/lib/store";
import { toast } from "@/components/toast";
import { PageHeader, Modal, Field, PrimaryBtn, GhostBtn, Select, SearchBox, inputCls } from "@/components/crud";
import { cn, formatDate, todayISO } from "@/lib/utils";

const AUDIENCES = ["All", "Teachers", "Students", "Parents"] as const;

export default function Notices() {
  const { db, update, user } = useStore();
  const canManage = user?.role === "Super Admin" || user?.role === "School Admin" || user?.role === "Principal" || user?.role === "Teacher" || user?.role === "Accountant";
  const [q, setQ] = useState("");
  const [audF, setAudF] = useState("all");
  const [draft, setDraft] = useState<NoticeRec | null>(null);

  const visible = db.notices.filter((n) => {
    if (user?.role === "Student") return n.audience === "All" || n.audience === "Students";
    if (user?.role === "Parent") return n.audience === "All" || n.audience === "Parents";
    if (user?.role === "Teacher") return n.audience === "All" || n.audience === "Teachers";
    return true;
  });
  const list = visible.filter((n) => (audF === "all" || n.audience === audF) && (!q.trim() || n.title.toLowerCase().includes(q.trim().toLowerCase())));

  function save() {
    if (!draft) return;
    if (draft.title.trim().length < 4) { toast("error", "Notice title must be at least 4 characters."); return; }
    if (draft.body.trim().length < 10) { toast("error", "Notice body must be at least 10 characters."); return; }
    if (draft.id) {
      update((d) => { const i = d.notices.findIndex((x) => x.id === draft.id); if (i >= 0) d.notices[i] = draft; }, { type: "notice", message: "Updated notice: " + draft.title });
      toast("success", "Notice updated.");
    } else {
      update((d) => { d.notices.unshift({ ...draft, id: "nt" + Date.now().toString(36), date: todayISO(), postedBy: user?.name ?? "Admin" }); }, { type: "notice", message: "Notice posted: " + draft.title });
      toast("success", "Notice posted to " + draft.audience + ".");
    }
    setDraft(null);
  }

  function remove(n: NoticeRec) {
    if (!window.confirm("Delete notice \"" + n.title + "\"?")) return;
    update((d) => { d.notices = d.notices.filter((x) => x.id !== n.id); }, { type: "notice", message: "Deleted notice: " + n.title });
    toast("success", "Notice deleted.");
  }

  return (
    <div>
      <PageHeader icon={Megaphone} title="Communication" subtitle="Notices and announcements"
        action={canManage ? <PrimaryBtn onClick={() => setDraft({ id: "", title: "", body: "", audience: "All", date: todayISO(), postedBy: "" })}><Plus className="h-4 w-4" /> Post Notice</PrimaryBtn> : undefined} />

      <div className="mb-4 flex flex-wrap items-center gap-3 animate-fade-up">
        <SearchBox value={q} onChange={setQ} placeholder="Search notices…" />
        <Select label="Audience" value={audF} onChange={setAudF} options={[{ value: "all", label: "All audiences" }, ...AUDIENCES.map((a) => ({ value: a, label: a }))]} />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {list.map((n, i) => (
          <div key={n.id} className="card relative p-5 transition-all hover:border-brand/35 animate-fade-up" style={{ animationDelay: `${(i % 4) * 70}ms` }}>
            <div className="flex items-start justify-between gap-3">
              <span className="rounded-full bg-brand/10 px-2.5 py-1 text-[11px] font-bold text-brand-strong ring-1 ring-brand/25">{n.audience}</span>
              {canManage && (
                <span className="flex gap-1">
                  <button onClick={() => setDraft(n)} aria-label="Edit notice" className="rounded-lg p-1.5 text-muted hover:bg-brand/10 hover:text-brand-strong"><Pencil className="h-4 w-4" /></button>
                  <button onClick={() => remove(n)} aria-label="Delete notice" className="rounded-lg p-1.5 text-muted hover:bg-danger/10 hover:text-danger"><Trash2 className="h-4 w-4" /></button>
                </span>
              )}
            </div>
            <h3 className="mt-3 font-display text-[15px] font-bold text-white">{n.title}</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-muted">{n.body}</p>
            <p className="mt-3 text-xs text-muted">{formatDate(n.date)} · posted by {n.postedBy}</p>
          </div>
        ))}
        {list.length === 0 && <p className="col-span-full py-10 text-center text-sm text-muted">No notices found.</p>}
      </div>

      <Modal open={!!draft} onClose={() => setDraft(null)} title={draft?.id ? "Edit Notice" : "Post Notice"} wide>
        {draft && (
          <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); save(); }}>
            <Field label="Title"><input className={inputCls} value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} /></Field>
            <Field label="Audience">
              <Select label="Audience" value={draft.audience} onChange={(v) => setDraft({ ...draft, audience: v as NoticeRec["audience"] })} options={AUDIENCES.map((a) => ({ value: a, label: a }))} />
            </Field>
            <Field label="Message"><textarea rows={4} className={cn(inputCls, "resize-none")} value={draft.body} onChange={(e) => setDraft({ ...draft, body: e.target.value })} /></Field>
            <div className="flex justify-end gap-3 pt-2">
              <GhostBtn onClick={() => setDraft(null)}>Cancel</GhostBtn>
              <PrimaryBtn type="submit"><Save className="h-4 w-4" /> {draft.id ? "Save Changes" : "Post Notice"}</PrimaryBtn>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}