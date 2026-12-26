import { Link } from "react-router-dom";
import { AuthShell } from "@/components/AuthShell";
import { PrimaryBtn, GhostBtn } from "@/components/crud";
import { toast } from "@/components/toast";
import { inputCls } from "@/components/crud";

function Note({ children }: { children: React.ReactNode }) {
  return <p className="rounded-xl bg-indigo-500/10 px-3.5 py-3 text-xs leading-relaxed text-indigo-300 ring-1 ring-indigo-500/25">{children}</p>;
}

function RegisterForm() {
  return (
    <div className="space-y-5">
      <Note>
        Registration isn't wired to a backend yet. This demo ships with <strong>one ready-made account per role</strong> — use any of the seven demo logins on the sign-in page to explore the full ERP.
      </Note>
      <div className="flex gap-3">
        <GhostBtn onClick={() => (window.location.href = "/login")}>Go to Login</GhostBtn>
        <Link to="/"><PrimaryBtn>Back to Home</PrimaryBtn></Link>
      </div>
    </div>
  );
}

export function Register() {
  return <AuthShell title="Create Account" subtitle="Join the Smart School ERP workspace" notice={undefined}>
    <RegisterForm />
  </AuthShell>;
}
export default function RegisterPage() { return <Register />; }
