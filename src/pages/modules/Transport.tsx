import { useState } from "react";
import { Bus, Plus, Pencil, Trash2, Users, Save, X, Check } from "lucide-react";
import { useStore, type VehicleRec } from "@/lib/store";
import { toast } from "@/components/toast";
import { PageHeader, Modal, Field, PrimaryBtn, GhostBtn, inputCls } from "@/components/crud";
import { cn } from "@/lib/utils";

const blank: VehicleRec = { id: "", number: "", route: "", driver: "", capacity: 32, studentIds: [] };

export default function Transport() {
  const { db, update } = useStore();
  const [draft, setDraft] = useState<VehicleRec | null>(null);
  const [alloc, setAlloc] = useState<VehicleRec | null>(null);

  function save() {
    if (!draft) return;
    if (!draft.number.trim() || !draft.route.trim()) { toast("error", "Vehicle number and route are required."); return; }
    if (draft.studentIds.length > draft.capacity) { toast("error", "Allocated students exceed capacity (" + draft.capacity + ")."); return; }
    if (draft.id) {
      update((d) => { const i = d.vehicles.findIndex((x) => x.id === draft.id); if (i >= 0) d.vehicles[i] = draft; }, { type: "transport", message: "Updated vehicle: " + draft.number });
      toast("success", "Vehicle updated.");
    } else {
      update((d) => { d.vehicles.push({ ...draft, id: "vh" + Date.now().toString(36) }); }, { type: "transport", message: "Vehicle added: " + draft.number + " (" + draft.route + ")" });
      toast("success", draft.number + " added on " + draft.route + ".");
    }
    setDraft(null);
  }

  function remove(v: VehicleRec) {
    if (!window.confirm("Remove vehicle " + v.number + " and unallocate its students?")) return;
    update((d) => { d.vehicles = d.vehicles.filter((x) => x.id !== v.id); }, { type: "transport", message: "Removed vehicle: " + v.number });
    toast("success", "Vehicle removed.");
  }

  function toggleAlloc(v: VehicleRec, studentId: string) {
    const isOn = v.studentIds.includes(studentId);
    if (!isOn && v.studentIds.length >= v.capacity) { toast("error", "This vehicle is at full capacity."); return; }
    update((d) => {
      const veh = d.vehicles.find((x) => x.id === v.id);
      if (!veh) return;
      veh.studentIds = isOn ? veh.studentIds.filter((x) => x !== studentId) : [...veh.studentIds, studentId];
    }, { type: "transport", message: (isOn ? "Removed from" : "Allocated to") + " " + v.number + ": " + db.students.find((s) => s.id === studentId)?.name });
    setAlloc({ ...v, studentIds: isOn ? v.studentIds.filter((x) => x !== studentId) : [...v.studentIds, studentId] });
  }

  return (
    <div>
      <PageHeader icon={Bus} title="Transport" subtitle="Vehicles, routes and student allocation"
        action={<PrimaryBtn onClick={() => setDraft({ ...blank })}><Plus className="h-4 w-4" /> Add Vehicle</PrimaryBtn>} />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {db.vehicles.map((v, i) => {
          const pct = Math.round((v.studentIds.length / v.capacity) * 100);
          return (
            <div key={v.id} className="card p-5 transition-all hover:-translate-y-1 hover:border-brand/35 animate-fade-up" style={{ animationDelay: `${i * 70}ms` }}>
              <div className="flex items-start justify-between">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand/15 text-brand-strong ring-1 ring-brand/30"><Bus className="h-5 w-5" /></span>
                <span className="flex gap-1">
                  <button onClick={() => setAlloc(v)} aria-label={"Allocate students to " + v.number} className="rounded-lg p-2 text-muted hover:bg-brand/10 hover:text-brand-strong"><Users className="h-4 w-4" /></button>
                  <button onClick={() => setDraft(v)} aria-label={"Edit " + v.number} className="rounded-lg p-2 text-muted hover:bg-brand/10 hover:text-brand-strong"><Pencil className="h-4 w-4" /></button>
                  <button onClick={() => remove(v)} aria-label={"Remove " + v.number} className="rounded-lg p-2 text-muted hover:bg-danger/10 hover:text-danger"><Trash2 className="h-4 w-4" /></button>
                </span>
              </div>
              <h3 className="mt-3 font-display text-base font-bold text-white">{v.number}</h3>
              <p className="text-xs text-muted">{v.route}</p>
              <p className="mt-1 text-xs text-muted">Driver: <span className="text-foreground">{v.driver}</span></p>
              <div className="mt-3">
                <div className="mb-1 flex justify-between text-xs text-muted"><span>{v.studentIds.length}/{v.capacity} seats allocated</span><span>{pct}%</span></div>
                <div className="h-2 overflow-hidden rounded-full bg-surface-2">
                  <div className={cn("h-full rounded-full transition-all duration-700", pct > 90 ? "bg-amber-500" : "bg-brand glow-red-sm")} style={{ width: pct + "%" }} />
                </div>
              </div>
            </div>
          );
        })}
        {db.vehicles.length === 0 && <p className="col-span-full py-10 text-center text-sm text-muted">No vehicles in the fleet yet.</p>}
      </div>

      <Modal open={!!alloc} onClose={() => setAlloc(null)} title={alloc ? "Allocate — " + alloc.number : ""} wide>
        {alloc && (
          <ul className="max-h-[55vh] space-y-2 overflow-y-auto pr-1">
            {db.students.filter((s) => s.status === "Active").map((s) => {
              const on = alloc.studentIds.includes(s.id);
              return (
                <li key={s.id}>
                  <button onClick={() => toggleAlloc(alloc, s.id)}
                    className="flex w-full items-center justify-between rounded-xl border border-line bg-surface-2/40 px-4 py-2.5 text-left transition-all hover:border-brand/40">
                    <span className="text-sm font-medium text-foreground">{s.name} <span className="text-xs text-muted">· {db.classes.find((c) => c.id === s.classId)?.name} {db.classes.find((c) => c.id === s.classId)?.section}</span></span>
                    <span className={cn("rounded-full p-1.5 ring-1", on ? "bg-brand/15 text-brand-strong ring-brand/30" : "bg-surface text-muted ring-line")}>
                      {on ? <Check /> : <X className="h-3.5 w-3.5" />}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </Modal>

      <Modal open={!!draft} onClose={() => setDraft(null)} title={draft?.id ? "Edit Vehicle" : "Add Vehicle"}>
        {draft && (
          <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); save(); }}>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Vehicle number"><input className={inputCls} value={draft.number} onChange={(e) => setDraft({ ...draft, number: e.target.value })} placeholder="TS 09 AB 1234" /></Field>
              <Field label="Capacity"><input type="number" min={1} className={inputCls} value={draft.capacity} onChange={(e) => setDraft({ ...draft, capacity: Math.max(1, Number(e.target.value)) })} /></Field>
            </div>
            <Field label="Route"><input className={inputCls} value={draft.route} onChange={(e) => setDraft({ ...draft, route: e.target.value })} placeholder="Route 4 — Kukatpally" /></Field>
            <Field label="Driver"><input className={inputCls} value={draft.driver} onChange={(e) => setDraft({ ...draft, driver: e.target.value })} /></Field>
            <div className="flex justify-end gap-3"><GhostBtn onClick={() => setDraft(null)}>Cancel</GhostBtn><PrimaryBtn type="submit"><Save className="h-4 w-4" /> {draft.id ? "Save Changes" : "Add Vehicle"}</PrimaryBtn></div>
          </form>
        )}
      </Modal>
    </div>
  );
}