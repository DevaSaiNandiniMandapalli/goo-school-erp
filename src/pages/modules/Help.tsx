import { useState } from "react";
import { HelpCircle, ChevronDown, BookOpen, Keyboard, Mail, ShieldCheck } from "lucide-react";
import { PageHeader } from "@/components/crud";
import { cn } from "@/lib/utils";

const FAQS = [
  { q: "How do role permissions work?", a: "Every module route is checked against your role before it renders. Super Admin and School Admin see everything; Principal, Teacher, Student, Parent and Accountant see scoped modules. Try the demo accounts on the sign-in page to see each perspective." },
  { q: "How do I record daily attendance?", a: "Open Attendance, pick a class and date, tap Present / Absent / Late per student (or 'All Present'), then Save Attendance. Saved days show a summary with present / absent / late counts and feed the attendance reports." },
  { q: "How are grades calculated?", a: "Exams store marks out of a maximum. On publishing, each subject percentage maps to a letter grade (A+ ≥ 90, A ≥ 80, B+ ≥ 70, B ≥ 60, C ≥ 50, D ≥ 40, else E), used in report cards and results." },
  { q: "How do fee payments and receipts work?", a: "In Fees, press Pay on any pending record, enter the amount and method. Balances update instantly, partial payments are tracked, and every payment gets a receipt number you can view and print." },
  { q: "Can I export data?", a: "Yes — Students, Teachers, Fees, Staff & Payroll and all Reports tabs have Export CSV buttons that download the filtered view exactly as shown." },
  { q: "Where is my data stored?", a: "This demo workspace keeps everything in your browser's local storage — nothing leaves your device. Use Settings → Reset Demo Data to restore the original seeded school." },
];

const SHORTCUTS = [
  ["Search anywhere", "Use the top bar search to jump to any student, teacher, notice or book."],
  ["Escape", "Closes any open dialog or panel."],
  ["Tab / Shift+Tab", "Move through all controls — the whole ERP is keyboard accessible."],
];

const DEMO_ACCOUNTS = [
  ["Super Admin", "super@gooschool.io", "Platform + everything"],
  ["School Admin", "admin@gooschool.io", "Whole school operations"],
  ["Principal", "principal@gooschool.io", "Academics + oversight"],
  ["Teacher", "teacher@gooschool.io", "Classes, attendance, marks"],
  ["Student", "student@gooschool.io", "Portal, homework, results"],
  ["Parent", "parent@gooschool.io", "Child progress + fees"],
  ["Accountant", "accountant@gooschool.io", "Fees + finance reports"],
];

export default function Help() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <div>
      <PageHeader icon={HelpCircle} title="Help Center" subtitle="Guides, demo accounts and answers to common questions" />

      <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <div className="card p-6 animate-fade-up">
          <h2 className="flex items-center gap-2 font-display text-base font-bold text-white"><BookOpen className="h-4 w-4 text-brand-strong" /> Frequently Asked Questions</h2>
          <div className="mt-4 space-y-2">
            {FAQS.map((f, i) => (
              <div key={i} className={cn("overflow-hidden rounded-xl border transition-colors", open === i ? "border-brand/40 bg-brand/5" : "border-line bg-surface-2/30")}>
                <button onClick={() => setOpen(open === i ? null : i)} aria-expanded={open === i}
                  className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left text-sm font-semibold text-foreground">
                  {f.q}
                  <ChevronDown className={cn("h-4 w-4 shrink-0 text-muted transition-transform duration-300", open === i && "rotate-180 text-brand-strong")} />
                </button>
                <div className={cn("grid transition-all duration-300", open === i ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0")}>
                  <p className="overflow-hidden px-4 pb-3.5 text-sm leading-relaxed text-muted">{f.a}</p>
                </div>
              </div>
            ))}
          </div>

          <h2 className="mt-6 flex items-center gap-2 font-display text-base font-bold text-white"><Keyboard className="h-4 w-4 text-brand-strong" /> Tips & Shortcuts</h2>
          <ul className="mt-3 space-y-2">
            {SHORTCUTS.map(([k, v]) => (
              <li key={k} className="flex items-start gap-3 rounded-xl border border-line bg-surface-2/30 px-4 py-2.5 text-sm">
                <span className="shrink-0 rounded-md bg-surface px-2 py-0.5 text-xs font-bold text-brand-strong ring-1 ring-line">{k}</span>
                <span className="text-muted">{v}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-4">
          <div className="card p-6 animate-fade-up" style={{ animationDelay: "90ms" }}>
            <h2 className="flex items-center gap-2 font-display text-base font-bold text-white"><ShieldCheck className="h-4 w-4 text-brand-strong" /> Demo Accounts</h2>
            <p className="mt-1 text-xs text-muted">One ready-made account per role — passwords are shown on the sign-in page when you pick a role chip.</p>
            <ul className="mt-3 space-y-2">
              {DEMO_ACCOUNTS.map(([role, email, scope]) => (
                <li key={role} className="rounded-xl border border-line bg-surface-2/30 px-3.5 py-2.5">
                  <p className="text-sm font-semibold text-foreground">{role}</p>
                  <p className="text-xs text-muted">{email} · {scope}</p>
                </li>
              ))}
            </ul>
          </div>

          <div className="card p-6 animate-fade-up" style={{ animationDelay: "160ms" }}>
            <h2 className="flex items-center gap-2 font-display text-base font-bold text-white"><Mail className="h-4 w-4 text-brand-strong" /> Still need help?</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">Write to the G∞ Solutions support desk and we'll get back within one business day.</p>
            <a href="mailto:support@gooschool.io" className="mt-3 inline-flex items-center gap-2 rounded-xl bg-brand px-4 py-2.5 text-sm font-bold text-white glow-red-sm transition-all hover:bg-brand-strong">
              <Mail className="h-4 w-4" /> Email the Support Desk
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}