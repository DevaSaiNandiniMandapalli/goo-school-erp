import { Link } from "react-router-dom";
import { AuthShell } from "@/components/AuthShell";
import { PrimaryBtn, GhostBtn } from "@/components/crud";
import { inputCls } from "@/components/crud";

export default function ForgotPassword() {
  return (
    <AuthShell title="Reset Password" subtitle="We'll help you recover access"
      notice="Password reset isn't wired to an email backend yet. Demo passwords are listed on the sign-in page under each role.">
      <div className="space-y-5">
        <div>
          <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-muted">Email</span>
          <input className={inputCls} placeholder="you@gooschool.io" />
        </div>
        <div className="flex gap-3">
          <GhostBtn onClick={() => { window.location.href = "/login"; }}>Back to Login</GhostBtn>
          <PrimaryBtn onClick={() => { window.location.href = "/login"; }}>Try Demo Login</PrimaryBtn>
        </div>
      </div>
    </AuthShell>
  );
}
