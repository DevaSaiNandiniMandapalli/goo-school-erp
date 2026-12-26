import { AuthShell } from "@/components/AuthShell";
import { GhostBtn } from "@/components/crud";

export default function ResetPassword() {
  return (
    <AuthShell title="Reset Password" subtitle="Set a new password"
      notice="Password reset isn't wired to an email backend yet. Please use one of the demo accounts to sign in.">
      <div className="space-y-5">
        <GhostBtn onClick={() => { window.location.href = "/login"; }}>Back to Login</GhostBtn>
      </div>
    </AuthShell>
  );
}
