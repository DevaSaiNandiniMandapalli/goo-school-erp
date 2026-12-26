import { useState } from "react";
import { ClipboardList, Save, KeyRound, Mail, Phone, ShieldCheck, UserRound } from "lucide-react";
import { useStore } from "@/lib/store";
import { toast } from "@/components/toast";
import { PageHeader, Field, PrimaryBtn, inputCls, Avatar } from "@/components/crud";
import { cn } from "@/lib/utils";

export default function Profile() {
  const { db, user: maybeUser, update } = useStore();
  const user = maybeUser as NonNullable<typeof maybeUser>;
  const [name, setName] = useState(user?.name ?? "");
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [curPw, setCurPw] = useState("");
  const [newPw, setNewPw] = useState("");
  const [confPw, setConfPw] = useState("");

  if (!user) return null;
  const linkedStudent = user.studentId ? db.students.find((s) => s.id === user.studentId) : null;
  const linkedStaff = user.staffId ? db.staff.find((s) => s.id === user.staffId) : null;
  const cls = linkedStudent ? db.classes.find((c) => c.id === linkedStudent.classId) : null;

  function saveDetails() {
    if (name.trim().length < 3) { toast("error", "Name must be at least 3 characters."); return; }
    if (phone && !/^\+?[\d\s-]{8,}$/.test(phone)) { toast("error", "Enter a valid phone number."); return; }
    update((d) => {
      const u = d.users.find((x) => x.id === user.id);
      if (u) { u.name = name.trim(); u.phone = phone.trim(); }
    }, { type: "settings", message: "Profile updated: " + name.trim() });
    toast("success", "Profile saved.");
  }

  function changePassword() {
    if (!curPw || !newPw || !confPw) { toast("error", "Fill in all three password fields."); return; }
    if (curPw !== user.password) { toast("error", "Current password is incorrect."); return; }
    if (newPw.length < 8) { toast("error", "New password must be at least 8 characters."); return; }
    if (newPw === curPw) { toast("error", "New password must be different from the current one."); return; }
    if (newPw !== confPw) { toast("error", "New passwords do not match."); return; }
    update((d) => {
      const u = d.users.find((x) => x.id === user.id);
      if (u) u.password = newPw;
    }, { type: "settings", message: "Password changed for " + user.email });
    setCurPw(""); setNewPw(""); setConfPw("");
    toast("success", "Password updated. Use it on your next sign-in.");
  }

  return (
    <div>
      <PageHeader icon={ClipboardList} title="My Profile" subtitle="Personal details and account security" />

      <div className="grid gap-4 lg:grid-cols-[1fr_1.2fr]">
        {/* identity card */}
        <div className="card relative overflow-hidden p-6 animate-fade-up">
          <div className="pointer-events-none absolute inset-0" style={{ background: "radial-gradient(360px 160px at 90% 0%, rgba(242,13,24,0.14), transparent 60%)" }} />
          <div className="relative flex items-center gap-4">
            <span style={{ transform: "scale(1.6)", transformOrigin: "left center", marginLeft: 10, marginRight: 16 }}><Avatar name={user.name + user.role} size={44} /></span>
            <div className="min-w-0">
              <h2 className="font-display text-xl font-extrabold text-white">{user.name}</h2>
              <span className="mt-1 inline-block rounded-full bg-brand/15 px-2.5 py-0.5 text-[11px] font-bold text-brand-strong ring-1 ring-brand/30">{user.role}</span>
            </div>
          </div>
          <div className="relative mt-6 space-y-2.5 text-sm">
            <p className="flex items-center gap-2.5 rounded-xl border border-line bg-surface-2/40 px-3.5 py-2.5"><Mail className="h-4 w-4 shrink-0 text-brand-strong" /> <span className="truncate text-foreground">{user.email}</span></p>
            <p className="flex items-center gap-2.5 rounded-xl border border-line bg-surface-2/40 px-3.5 py-2.5"><Phone className="h-4 w-4 shrink-0 text-brand-strong" /> <span className="text-foreground">{user.phone || "— add a phone number"}</span></p>
            <p className="flex items-center gap-2.5 rounded-xl border border-line bg-surface-2/40 px-3.5 py-2.5"><ShieldCheck className="h-4 w-4 shrink-0 text-brand-strong" /> <span className="text-foreground">{db.school.name}</span></p>
          </div>
          {(linkedStudent || linkedStaff) && (
            <div className="relative mt-4 rounded-xl border border-brand/25 bg-brand/5 px-4 py-3 text-xs leading-relaxed text-muted">
              {linkedStudent && (
                <p><UserRound className="mr-1.5 inline h-3.5 w-3.5 text-brand-strong" />
                  Linked student: <span className="font-semibold text-foreground">{linkedStudent.name}</span> · {cls?.name} {cls?.section} · {linkedStudent.admNo}
                </p>
              )}
              {linkedStaff && (
                <p><UserRound className="mr-1.5 inline h-3.5 w-3.5 text-brand-strong" />
                  Staff profile: <span className="font-semibold text-foreground">{linkedStaff.name}</span> · {linkedStaff.department} · {linkedStaff.empId}
                </p>
              )}
            </div>
          )}
        </div>

        <div className="space-y-4">
          {/* details form */}
          <div className="card p-6 animate-fade-up" style={{ animationDelay: "90ms" }}>
            <h2 className="font-display text-base font-bold text-white">Personal Details</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Field label="Full name"><input className={inputCls} value={name} onChange={(e) => setName(e.target.value)} /></Field>
              <Field label="Phone"><input className={inputCls} value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+91 …" /></Field>
              <Field label="Email (sign-in ID)"><input className={cn(inputCls, "opacity-60")} value={user.email} disabled /></Field>
              <Field label="Role"><input className={cn(inputCls, "opacity-60")} value={user.role} disabled /></Field>
            </div>
            <div className="mt-4 flex justify-end"><PrimaryBtn onClick={saveDetails}><Save className="h-4 w-4" /> Save Details</PrimaryBtn></div>
          </div>

          {/* password */}
          <div className="card p-6 animate-fade-up" style={{ animationDelay: "160ms" }}>
            <h2 className="flex items-center gap-2 font-display text-base font-bold text-white"><KeyRound className="h-4 w-4 text-brand-strong" /> Change Password</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              <Field label="Current"><input type="password" className={inputCls} value={curPw} onChange={(e) => setCurPw(e.target.value)} autoComplete="current-password" /></Field>
              <Field label="New (min 8 chars)"><input type="password" className={inputCls} value={newPw} onChange={(e) => setNewPw(e.target.value)} autoComplete="new-password" /></Field>
              <Field label="Confirm new"><input type="password" className={inputCls} value={confPw} onChange={(e) => setConfPw(e.target.value)} autoComplete="new-password" /></Field>
            </div>
            <div className="mt-4 flex justify-end"><PrimaryBtn onClick={changePassword}><KeyRound className="h-4 w-4" /> Update Password</PrimaryBtn></div>
            <p className="mt-3 text-xs text-muted">Demo note: accounts are stored in this browser's demo workspace — passwords here are for demonstration only, never reuse a real password.</p>
          </div>
        </div>
      </div>
    </div>
  );
}