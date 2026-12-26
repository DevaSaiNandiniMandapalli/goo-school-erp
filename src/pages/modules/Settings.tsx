import { useState } from "react";
import { Settings as Cog, Save, RotateCcw, ShieldCheck } from "lucide-react";
import { useStore, ROLE_ACCESS, ALL_MODULES, type Accent } from "@/lib/store";
import { toast } from "@/components/toast";
import { PageHeader, Field, PrimaryBtn, GhostBtn, inputCls } from "@/components/crud";
import { cn } from "@/lib/utils";

const ACCENT_OPTIONS: Array<{ id: Accent; label: string; color: string }> = [
  { id: "red", label: "Vivid Red", color: "#f20d18" },
  { id: "rose", label: "Rose", color: "#f43f5e" },
  { id: "orange", label: "Orange", color: "#f97316" },
];

export default function SettingsPage() {
  const { db, update, setAccent, setTheme, theme, resetDemo, user } = useStore();
  const [school, setSchool] = useState(db.school);

  function saveSchool() {
    if (school.name.trim().length < 3) { toast("error", "School name must be at least 3 characters."); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(school.email)) { toast("error", "Enter a valid school email."); return; }
    update((d) => { d.school = school; }, { type: "settings", message: "School profile updated" });
    toast("success", "School profile saved.");
  }

  const canManage = user?.role === "Super Admin" || user?.role === "School Admin" || user?.role === "Principal";

  return (
    <div>
      <PageHeader icon={Cog} title="Settings" subtitle="School profile, academic year, roles and appearance" />

      <div className="grid gap-4 lg:grid-cols-2">
        {/* school profile */}
        <div className="card p-6 animate-fade-up">
          <h2 className="font-display text-base font-bold text-white">School Profile</h2>
          <p className="mt-1 text-xs text-muted">Appears across the ERP — receipts, reports and portals.</p>
          <div className={cn("mt-4 grid gap-4 sm:grid-cols-2", !canManage && "pointer-events-none opacity-60")}>
            <Field label="School name"><input className={inputCls} value={school.name} onChange={(e) => setSchool({ ...school, name: e.target.value })} /></Field>
            <Field label="Tagline"><input className={inputCls} value={school.tagline} onChange={(e) => setSchool({ ...school, tagline: e.target.value })} /></Field>
            <Field label="Principal"><input className={inputCls} value={school.principal} onChange={(e) => setSchool({ ...school, principal: e.target.value })} /></Field>
            <Field label="Academic year"><input className={inputCls} value={school.academicYear} onChange={(e) => setSchool({ ...school, academicYear: e.target.value })} /></Field>
            <Field label="Phone"><input className={inputCls} value={school.phone} onChange={(e) => setSchool({ ...school, phone: e.target.value })} /></Field>
            <Field label="Email"><input className={inputCls} value={school.email} onChange={(e) => setSchool({ ...school, email: e.target.value })} /></Field>
            <div className="sm:col-span-2"><Field label="Address"><input className={inputCls} value={school.address} onChange={(e) => setSchool({ ...school, address: e.target.value })} /></Field></div>
          </div>
          <div className="mt-4 flex justify-end">
            <PrimaryBtn onClick={saveSchool} disabled={!canManage}><Save className="h-4 w-4" /> Save Profile</PrimaryBtn>
          </div>
          {!canManage && <p className="mt-2 text-right text-xs text-muted">Only Super Admin, School Admin or Principal can edit the profile.</p>}
        </div>

        <div className="space-y-4">
          {/* appearance */}
          <div className="card p-6 animate-fade-up" style={{ animationDelay: "90ms" }}>
            <h2 className="font-display text-base font-bold text-white">Appearance</h2>
            <p className="mt-1 text-xs text-muted">Pick your brand accent — the whole interface follows.</p>
            <div className="mt-4 flex flex-wrap gap-3">
              {([["dark", "Dark", "Moon"], ["light", "Light", "Sun"]] as const).map(([t, label]) => (
                <button key={t} onClick={() => setTheme(t)}
                  className={"rounded-xl border px-4 py-2.5 text-sm font-semibold transition-all " + (theme === t ? "border-brand/60 bg-brand/10 text-foreground" : "border-line text-muted hover:text-foreground")}>
                  {label}
                </button>
              ))}
            </div>
            <div className="mt-4 flex gap-3">
              {ACCENT_OPTIONS.map((a) => (
                <button key={a.id} onClick={() => setAccent(a.id)}
                  className={cn("flex items-center gap-2.5 rounded-xl border px-4 py-2.5 text-sm font-semibold transition-all",
                    db.settings.accent === a.id ? "border-brand/60 bg-brand/10 text-foreground" : "border-line text-muted hover:text-foreground")}>
                  <span className="h-4 w-4 rounded-full" style={{ background: a.color, boxShadow: "0 0 12px " + a.color }} />
                  {a.label}
                </button>
              ))}
            </div>
          </div>

          {/* roles matrix */}
          <div className="card p-6 animate-fade-up" style={{ animationDelay: "160ms" }}>
            <h2 className="flex items-center gap-2 font-display text-base font-bold text-white"><ShieldCheck className="h-4 w-4 text-brand-strong" /> Role Permissions</h2>
            <p className="mt-1 text-xs text-muted">Module access per role — enforced on every route.</p>
            <div className="mt-4 max-h-64 overflow-auto rounded-xl border border-line">
              <table className="w-full min-w-[520px] text-left text-xs">
                <thead className="sticky top-0 bg-surface-2">
                  <tr className="border-b border-line">
                    <th className="px-3 py-2 font-bold uppercase text-muted">Role</th>
                    <th className="px-3 py-2 font-bold uppercase text-muted">Modules</th>
                  </tr>
                </thead>
                <tbody>
                  {(Object.keys(ROLE_ACCESS) as Array<keyof typeof ROLE_ACCESS>).map((role) => (
                    <tr key={role} className="border-b border-line/60 last:border-0">
                      <td className="px-3 py-2 font-semibold text-foreground">{role}</td>
                      <td className="px-3 py-2 text-muted">
                        {ROLE_ACCESS[role].length === ALL_MODULES.length ? "All modules" : ROLE_ACCESS[role].length + " modules"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* danger zone */}
          <div className="card border-danger/30 p-6 animate-fade-up" style={{ animationDelay: "220ms" }}>
            <h2 className="font-display text-base font-bold text-white">Danger Zone</h2>
            <p className="mt-1 text-xs text-muted">Restore the demo school to its original seeded data. You will be signed out.</p>
            <button onClick={() => { if (window.confirm("Reset all demo data and sign out?")) { resetDemo(); toast("info", "Demo data restored. Sign in again to explore."); } }}
              className="mt-4 inline-flex items-center gap-2 rounded-xl border border-danger/40 px-4 py-2.5 text-sm font-bold text-danger transition-all hover:bg-danger/10">
              <RotateCcw className="h-4 w-4" /> Reset Demo Data
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}