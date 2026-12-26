import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Menu, X, ArrowRight, Users, GraduationCap, ClipboardCheck, FileSpreadsheet, IndianRupee,
  CalendarDays, Megaphone, BarChart3, ChevronDown, Play, Check, Star, School, BookOpenCheck,
  Library, Bus, Mail, Loader2, Search, Bell, LayoutDashboard, ShieldCheck, Headphones, Landmark,
  BookOpen, TrendingUp, Lock,
} from "lucide-react";
import { Toaster, toast } from "@/components/toast";
import { cn } from "@/lib/utils";

/* ============ SVG school building ============ */

function SchoolBuilding({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 360 220" className={className} aria-hidden>
      <defs>
        <linearGradient id="bldg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1d2434" />
          <stop offset="100%" stopColor="#10151f" />
        </linearGradient>
        <linearGradient id="roof" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f20d18" />
          <stop offset="100%" stopColor="#8e0a10" />
        </linearGradient>
      </defs>
      {/* main block */}
      <rect x="40" y="70" width="280" height="130" rx="6" fill="url(#bldg)" stroke="#2a3547" />
      {/* roof */}
      <polygon points="30,70 180,34 330,70" fill="url(#roof)" />
      <rect x="30" y="68" width="300" height="8" rx="3" fill="#f20d18" opacity="0.85" />
      {/* center tower */}
      <rect x="140" y="52" width="80" height="34" rx="4" fill="#1a2130" stroke="#2a3547" />
      <circle cx="180" cy="44" r="9" fill="none" stroke="#f20d18" strokeWidth="2.5" />
      <line x1="180" y1="35" x2="180" y2="26" stroke="#f20d18" strokeWidth="2" />
      <polygon points="180,26 196,30 180,34" fill="#f20d18" />
      {/* windows */}
      {[0, 1, 2, 3, 4].map((c) =>
        [0, 1].map((r) => (
          <rect key={c + "-" + r} x={62 + c * 34} y={92 + r * 34} width="22" height="24" rx="3"
            fill={c === 2 && r === 0 ? "#f20d18" : "#233046"} stroke="#2f3b52"
            className={c === 2 && r === 0 ? "animate-pulse-dot" : ""} />
        ))
      )}
      {/* door */}
      <rect x="160" y="150" width="40" height="50" rx="4" fill="#f20d18" opacity="0.9" />
      <rect x="166" y="158" width="12" height="18" rx="2" fill="#0b0e15" opacity="0.5" />
      <rect x="182" y="158" width="12" height="18" rx="2" fill="#0b0e15" opacity="0.5" />
      {/* sign */}
      <rect x="128" y="206" width="104" height="12" rx="3" fill="#151b28" stroke="#2a3547" />
      <text x="180" y="215" textAnchor="middle" fill="#8b93a7" fontSize="8" fontWeight="700" letterSpacing="3">SCHOOL</text>
      {/* ground */}
      <rect x="16" y="198" width="328" height="4" rx="2" fill="#1c2434" />
    </svg>
  );
}

/* ============ hero dashboard mock (showcase numbers, like the reference) ============ */

function HeroDashboardMock() {
  const kpis = [
    { icon: Users, v: "2,450", l: "Total Students", chip: "bg-brand/15 text-brand-strong ring-brand/30" },
    { icon: GraduationCap, v: "180", l: "Total Teachers", chip: "bg-purple-500/15 text-purple-400 ring-purple-500/30" },
    { icon: ClipboardCheck, v: "95%", l: "Attendance Rate", chip: "bg-emerald-500/15 text-emerald-400 ring-emerald-500/30" },
    { icon: School, v: "25", l: "Total Classes", chip: "bg-blue-500/15 text-blue-400 ring-blue-500/30" },
  ];
  const menu = [
    { icon: LayoutDashboard, label: "Dashboard", active: true },
    { icon: Users, label: "Students" },
    { icon: GraduationCap, label: "Teachers" },
    { icon: School, label: "Classes" },
    { icon: ClipboardCheck, label: "Attendance" },
    { icon: FileSpreadsheet, label: "Exams" },
    { icon: IndianRupee, label: "Fees" },
    { icon: Megaphone, label: "Notices" },
  ];
  const actions = [
    { icon: Users, label: "Add Student" },
    { icon: BarChart3, label: "View Reports" },
    { icon: IndianRupee, label: "Manage Fees" },
    { icon: Megaphone, label: "Send Notice" },
  ];
  const pts = [30, 44, 38, 56, 50, 66, 60, 74, 70];
  const W = 250, H = 76;
  const coords = pts.map((p, i) => [(i / (pts.length - 1)) * W, H - 4 - (p / 82) * (H - 8)] as [number, number]);
  const line = coords.map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + "," + p[1].toFixed(1)).join(" ");

  return (
    <div className="relative" style={{ perspective: "1800px" }}>
      <div className="absolute -inset-10 rounded-[36px] bg-brand/15 blur-3xl" aria-hidden />
      <div className="absolute -inset-1 rounded-2xl bg-gradient-to-tr from-brand/40 via-brand/10 to-transparent blur-[6px]" aria-hidden />
      <div
        className="relative overflow-hidden rounded-xl border border-[#3a1218] bg-[#0a0c12] shadow-[0_50px_120px_-30px_rgba(242,13,24,0.45),0_40px_90px_rgba(0,0,0,0.7)]"
        style={{ transform: "rotateY(-14deg) rotateX(5deg) rotateZ(-1deg)" }}>
        <div className="flex">
          {/* mini sidebar */}
          <div className="hidden w-[118px] shrink-0 flex-col border-r border-line bg-[#080a10] p-2.5 sm:flex">
            <div className="flex items-center gap-1.5 px-1 pb-3 pt-1">
              <img src="/goo-mark.png" alt="" className="h-4 w-auto" />
              <span className="text-[8px] font-bold text-white">School ERP</span>
            </div>
            <div className="space-y-0.5">
              {menu.map((m) => (
                <div key={m.label} className={cn(
                  "flex items-center gap-1.5 rounded-md px-2 py-1.5 text-[8px] font-semibold",
                  m.active ? "bg-brand text-white glow-red-sm" : "text-muted",
                )}>
                  <m.icon className="h-2.5 w-2.5" /> {m.label}
                </div>
              ))}
            </div>
          </div>
          {/* mini main */}
          <div className="min-w-0 flex-1 p-2.5">
            <div className="flex items-center gap-2">
              <div className="flex h-5 flex-1 items-center gap-1.5 rounded-md border border-line bg-surface-2/70 px-2 text-[8px] text-muted">⌕ Search...</div>
              <span className="relative text-muted"><Bell className="h-3 w-3" /><span className="absolute -right-1 -top-1 flex h-2 min-w-[8px] items-center justify-center rounded-full bg-brand px-0.5 text-[5px] font-bold text-white">3</span></span>
              <span className="flex items-center gap-1"><span className="flex h-4 w-4 items-center justify-center rounded-full bg-gradient-to-br from-rose-400 to-rose-700 text-[6px] font-bold text-white">P</span><span className="text-[8px] font-semibold text-white">Principal</span></span>
            </div>
            <div className="relative mt-2 overflow-hidden rounded-lg border border-brand/25 bg-[#12060a] px-3 py-2.5">
              <div className="absolute inset-0" style={{ background: "radial-gradient(240px 90px at 88% 50%, rgba(242,13,24,0.4), transparent 65%)" }} />
              <p className="relative text-[10px] font-extrabold text-white">Welcome Back, <span className="text-brand-strong">Principal</span>! 👋</p>
              <p className="relative text-[7px] text-muted">Manage your school efficiently with G∞ Solutions</p>
            </div>
            <div className="mt-2 grid grid-cols-4 gap-1.5">
              {kpis.map((k) => (
                <div key={k.l} className="rounded-md border border-line bg-surface-2/50 p-1.5">
                  <span className={cn("flex h-3.5 w-3.5 items-center justify-center rounded ring-1", k.chip)}><k.icon className="h-2 w-2" /></span>
                  <p className="mt-1 truncate text-[10px] font-extrabold text-white">{k.v}</p>
                  <p className="truncate text-[6px] text-muted">{k.l}</p>
                </div>
              ))}
            </div>
            <div className="mt-2 grid grid-cols-[1.7fr_1fr] gap-1.5">
              <div className="rounded-md border border-line bg-surface-2/40 p-2">
                <div className="flex items-center justify-between">
                  <p className="text-[8px] font-bold text-white">Academic Performance</p>
                  <span className="rounded border border-line px-1 py-0.5 text-[5px] text-muted">Academic Year ▾</span>
                </div>
                <svg viewBox={`0 0 ${W} ${H}`} className="mt-1 h-16 w-full" preserveAspectRatio="none" aria-hidden>
                  <path d={`${line} L${W},${H} L0,${H} Z`} fill="#f20d18" opacity="0.16" />
                  <path d={line} fill="none" stroke="#f20d18" strokeWidth="2" />
                  {coords.map((c, i) => <circle key={i} cx={c[0]} cy={c[1]} r="1.8" fill="#f20d18" />)}
                </svg>
                <div className="flex justify-between px-1 text-[5px] text-muted"><span>Jan</span><span>Mar</span><span>May</span><span>Jul</span><span>Sep</span><span>Nov</span></div>
              </div>
              <div className="rounded-md border border-line bg-surface-2/40 p-2">
                <p className="text-[8px] font-bold text-white">Quick Actions</p>
                <div className="mt-1.5 space-y-1">
                  {actions.map((a) => (
                    <span key={a.label} className="flex items-center gap-1.5 rounded border border-line bg-surface px-1.5 py-1">
                      <a.icon className="h-2.5 w-2.5 text-brand-strong" />
                      <span className="text-[6px] font-semibold text-muted">{a.label}</span>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============ page ============ */

const NAV_LINKS = [
  { href: "#home", label: "Home", active: true },
  { href: "#features", label: "Features", dropdown: true },
  { href: "#solutions", label: "Solutions", dropdown: true },
  { href: "#pricing", label: "Pricing" },
  { href: "#about", label: "About" },
  { href: "#contact", label: "Contact" },
];

const FEATURE_CARDS = [
  { icon: Users, title: "Student Management", desc: "Easily manage student records and academic details." },
  { icon: ClipboardCheck, title: "Attendance Tracking", desc: "Track attendance with real-time updates." },
  { icon: FileSpreadsheet, title: "Exam Management", desc: "Conduct exams and analyze results." },
  { icon: BarChart3, title: "Comprehensive Reports", desc: "Get detailed reports and insights." },
];

const STATS = [
  { icon: Landmark, v: "500+", l: "Schools Trust Us" },
  { icon: Users, v: "1M+", l: "Students Managed" },
  { icon: TrendingUp, v: "99.9%", l: "Uptime" },
  { icon: Headphones, v: "24/7", l: "Support" },
];

const MODULES = [
  { icon: Users, title: "Student Management", desc: "Admissions, profiles, records and class allocation." },
  { icon: GraduationCap, title: "Teacher Management", desc: "Staff profiles, subjects and departments." },
  { icon: ClipboardCheck, title: "Attendance", desc: "Daily attendance, absent records and reports." },
  { icon: School, title: "Class Management", desc: "Classes, sections and subject allocation." },
  { icon: CalendarDays, title: "Timetable", desc: "Teacher and class schedules at a glance." },
  { icon: FileSpreadsheet, title: "Examination", desc: "Exams, marks, grades and report cards." },
  { icon: IndianRupee, title: "Fee Management", desc: "Fee structures, payments, pending fees and receipts." },
  { icon: BookOpenCheck, title: "Homework", desc: "Assignments, submissions and due dates." },
  { icon: Megaphone, title: "Communication", desc: "Notices and announcements for every audience." },
  { icon: Library, title: "Library", desc: "Catalogue, issue and return management." },
  { icon: Bus, title: "Transport", desc: "Vehicles, routes and student allocation." },
  { icon: BarChart3, title: "Academic Reports", desc: "Academic, attendance and financial reports." },
];

const CHECKS = ["Secure & Reliable Platform", "Easy to Use Interface", "Real-time Analytics", "Dedicated Support"];

export default function Landing() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [faqOpen, setFaqOpen] = useState<number | null>(0);
  const [contact, setContact] = useState({ name: "", email: "", message: "" });
  const [sending, setSending] = useState(false);

  function sendContact(e: React.FormEvent) {
    e.preventDefault();
    if (contact.name.trim().length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact.email) || contact.message.trim().length < 10) {
      toast("error", "Please fill in your name, a valid email and a message (10+ characters).");
      return;
    }
    setSending(true);
    const subject = encodeURIComponent("Smart School ERP enquiry from " + contact.name.trim());
    const body = encodeURIComponent(contact.message.trim() + "\n\n— " + contact.name.trim() + " (" + contact.email.trim() + ")");
    window.location.href = `mailto:hello@goosolutions.io?subject=${subject}&body=${body}`;
    setTimeout(() => { setSending(false); toast("success", "Opening your email client with the message pre-filled."); }, 500);
  }

  return (
    <div id="home" className="min-h-screen overflow-x-clip">
      <Toaster />
      {/* ================= NAV ================= */}
      <header className="sticky top-0 z-50 border-b border-line/50 bg-[#080a10]/85 backdrop-blur-xl">
        <div className="mx-auto flex h-[60px] max-w-7xl items-center justify-between gap-4 px-4 lg:px-6">
          <Link to="/" className="flex items-center gap-2.5">
            <img src="/goo-mark.png" alt="G∞ Solutions" className="h-8 w-auto drop-shadow-[0_0_12px_rgba(242,13,24,0.55)]" />
            <span>
              <span className="block font-display text-[15px] font-bold leading-none tracking-tight text-white">G∞ Solutions</span>
              <span className="mt-0.5 block text-[8px] font-semibold uppercase tracking-[0.22em] text-muted">Smart School ERP</span>
            </span>
          </Link>
          <nav className="hidden items-center gap-7 lg:flex" aria-label="Landing navigation">
            {NAV_LINKS.map((l) => (
              <a key={l.href} href={l.href} className={cn(
                "relative text-sm font-medium transition-colors hover:text-white",
                l.active ? "text-brand-strong" : "text-muted",
              )}>
                {l.label}
                {l.active && <span className="absolute -bottom-[21px] left-0 right-0 h-0.5 rounded-full bg-brand-strong glow-red-sm" />}
              </a>
            ))}
          </nav>
          <div className="hidden items-center gap-2.5 lg:flex">
            <button onClick={() => toast("info", "Search lives inside the ERP — log in to try it.")} aria-label="Search"
              className="flex items-center gap-2 rounded-lg border border-line bg-surface px-3 py-1.5 text-xs text-muted transition-colors hover:border-brand/40 hover:text-white">
              <Search className="h-3.5 w-3.5" /> Search...
            </button>
            <button onClick={() => toast("info", "Notices appear here once you're signed in.")} aria-label="Notifications"
              className="relative rounded-lg p-2 text-muted transition-colors hover:bg-surface-2 hover:text-white">
              <Bell className="h-[18px] w-[18px]" />
              <span className="absolute right-0.5 top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-brand px-1 text-[9px] font-bold text-white">3</span>
            </button>
            <Link to="/login" className="rounded-xl border border-line bg-surface px-5 py-2 text-sm font-semibold text-white transition-all hover:border-brand/50 hover:bg-surface-2">Login</Link>
            <Link to="/register" className="inline-flex items-center gap-1.5 rounded-xl bg-brand px-5 py-2 text-sm font-bold text-white glow-red-sm transition-all hover:bg-brand-strong active:scale-[0.98]">
              Get Started <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <button onClick={() => setMenuOpen((s) => !s)} aria-label="Toggle menu" aria-expanded={menuOpen} className="rounded-lg p-2 text-muted hover:bg-surface-2 hover:text-foreground lg:hidden">
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
        {menuOpen && (
          <div className="border-t border-line bg-[#080a10] px-4 py-4 lg:hidden">
            <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
              {NAV_LINKS.map((l) => (
                <a key={l.href} href={l.href} onClick={() => setMenuOpen(false)} className="rounded-lg px-3 py-2.5 text-sm font-medium text-muted hover:bg-surface-2 hover:text-white">
                  {l.label}
                </a>
              ))}
              <div className="mt-3 grid grid-cols-2 gap-2">
                <Link to="/login" className="rounded-xl border border-line bg-surface px-4 py-2.5 text-center text-sm font-semibold text-white">Login</Link>
                <Link to="/register" className="rounded-xl bg-brand px-4 py-2.5 text-center text-sm font-bold text-white">Get Started</Link>
              </div>
            </nav>
          </div>
        )}
      </header>

      {/* ================= HERO ================= */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0" style={{
          background: "radial-gradient(1000px 520px at 72% 10%, rgba(242,13,24,0.17), transparent 60%), radial-gradient(900px 480px at 20% 100%, rgba(242,13,24,0.20), transparent 62%)",
        }} />
        <div className="grid-pattern pointer-events-none absolute inset-0 opacity-40 [mask-image:radial-gradient(1000px_600px_at_65%_25%,black,transparent)]" />
        <div className="pointer-events-none absolute -bottom-52 left-1/2 h-[420px] w-[140%] -translate-x-1/2 rounded-[100%] border-t-[3px] border-brand/50 blur-[6px]" aria-hidden />
        <div className="pointer-events-none absolute -bottom-64 left-1/2 h-[460px] w-[120%] -translate-x-1/2 rounded-[100%] border-t-2 border-brand/30 blur-[10px]" aria-hidden />
        <SchoolBuilding className="pointer-events-none absolute -right-8 bottom-0 hidden w-[340px] opacity-70 [mask-image:linear-gradient(to_left,black_55%,transparent_98%)] xl:block" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-4 pb-24 pt-14 lg:grid-cols-[0.92fr_1.08fr] lg:px-6 lg:pb-28 lg:pt-16">
          <div className="animate-fade-up">
            <span className="inline-flex items-center gap-2 rounded-full bg-brand/12 px-4 py-1.5 text-xs font-semibold text-brand-strong ring-1 ring-brand/30">
              <School className="h-3.5 w-3.5" /> Complete School Management System
            </span>
            <h1 className="mt-6 font-display text-[44px] font-extrabold leading-[1.02] tracking-tight text-white sm:text-[58px] lg:text-[64px]">
              Smarter <span className="text-brand-strong text-glow">School</span><br />Brighter Future
            </h1>
            <p className="mt-5 max-w-lg text-base leading-relaxed text-muted sm:text-[17px]">
              G∞ Solutions School ERP helps you manage students, teachers, academics and administration — all in one place.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link to="/register" className="inline-flex items-center gap-2 rounded-xl bg-brand px-6 py-3 text-sm font-bold text-white glow-red-sm transition-all hover:bg-brand-strong active:scale-[0.98]">
                Get Started <ArrowRight className="h-4 w-4" />
              </Link>
              <a href="#features" className="inline-flex items-center gap-2.5 rounded-xl border border-line bg-surface/70 px-6 py-3 text-sm font-semibold text-white transition-all hover:border-brand/40 hover:bg-surface-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand/15 text-brand-strong ring-1 ring-brand/30">
                  <Play className="h-3 w-3 fill-current" />
                </span>
                Watch Demo
              </a>
            </div>
          </div>
          <div className="animate-fade-up [animation-delay:120ms]">
            <HeroDashboardMock />
          </div>
        </div>
      </section>

      {/* ================= FEATURE CARDS ================= */}
      <section id="features" className="relative z-10 mx-auto max-w-7xl scroll-mt-20 px-4 lg:px-6">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {FEATURE_CARDS.map((f, i) => (
            <div key={f.title} className="card group relative flex gap-4 p-5 transition-all hover:-translate-y-1 hover:border-brand/40 hover:shadow-[0_20px_50px_-20px_rgba(242,13,24,0.4)] animate-fade-up" style={{ animationDelay: `${i * 80}ms` }}>
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand/15 text-brand-strong ring-1 ring-brand/30 transition-transform group-hover:scale-110">
                <f.icon className="h-5 w-5" />
              </span>
              <div className="min-w-0 pr-8">
                <h3 className="font-display text-[15px] font-bold text-white">{f.title}</h3>
                <p className="mt-1 text-xs leading-relaxed text-muted">{f.desc}</p>
              </div>
              <a href="#solutions" aria-label={"Explore " + f.title}
                className="absolute right-4 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-line text-muted transition-all group-hover:border-brand/50 group-hover:bg-brand/10 group-hover:text-brand-strong">
                <ArrowRight className="h-4 w-4" />
              </a>
            </div>
          ))}
        </div>
      </section>

      {/* ================= STATS STRIP ================= */}
      <section className="mt-16 border-y border-brand/20 bg-gradient-to-r from-[#160409] via-[#0d0509] to-[#160409]">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-y-8 px-4 py-10 lg:grid-cols-4 lg:px-6">
          {STATS.map((s, i) => (
            <div key={s.l} className={cn("flex items-center justify-center gap-4", i > 0 && "lg:border-l lg:border-brand/25")}>
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand/15 text-brand-strong ring-1 ring-brand/30 glow-red-sm">
                <s.icon className="h-6 w-6" />
              </span>
              <span>
                <span className="block font-display text-2xl font-extrabold text-white">{s.v}</span>
                <span className="block text-xs text-muted">{s.l}</span>
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* ================= WHY CHOOSE US ================= */}
      <section className="mx-auto max-w-7xl px-4 py-20 lg:px-6">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div className="relative animate-fade-up">
            <div className="absolute -inset-6 rounded-[32px] bg-brand/10 blur-3xl" aria-hidden />
            <div className="card relative overflow-hidden p-6">
              <SchoolBuilding className="mx-auto w-full max-w-md" />
            </div>
          </div>
          <div className="animate-fade-up [animation-delay:120ms]">
            <span className="inline-flex items-center gap-2 rounded-full bg-brand/12 px-4 py-1.5 text-xs font-semibold text-brand-strong ring-1 ring-brand/30">
              <Star className="h-3.5 w-3.5" /> Why Choose G∞ Solutions
            </span>
            <h2 className="mt-5 font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              Innovative School ERP<br />for a <span className="text-brand-strong text-glow">Digital Tomorrow</span>
            </h2>
            <p className="mt-4 max-w-lg text-[15px] leading-relaxed text-muted">
              Simplify school operations, enhance communication, and create a better learning environment with our powerful and easy-to-use School ERP solution.
            </p>
            <ul className="mt-6 space-y-3">
              {CHECKS.map((c) => (
                <li key={c} className="flex items-center gap-3 text-sm font-medium text-foreground">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand/15 text-brand-strong ring-1 ring-brand/30">
                    <Check className="h-3.5 w-3.5" />
                  </span>
                  {c}
                </li>
              ))}
            </ul>
            <a href="#solutions" className="mt-8 inline-flex items-center gap-2 rounded-xl bg-brand px-6 py-3 text-sm font-bold text-white glow-red-sm transition-all hover:bg-brand-strong active:scale-[0.98]">
              Learn More <ArrowRight className="h-4 w-4" />
            </a>
          </div>
        </div>
      </section>

      {/* ================= MODULES / SOLUTIONS ================= */}
      <section id="solutions" className="scroll-mt-20 border-y border-line/50 bg-surface/30 py-20">
        <div className="mx-auto max-w-7xl px-4 lg:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full bg-brand/12 px-3.5 py-1.5 text-xs font-semibold text-brand-strong ring-1 ring-brand/30">Solutions</span>
            <h2 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl">Every module your school needs, <span className="text-brand-strong">in one ERP</span></h2>
            <p className="mt-3 text-base text-muted">16 integrated modules covering academics, finance and operations.</p>
          </div>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {MODULES.map((m, i) => (
              <div key={m.title} className="card group p-5 transition-all hover:-translate-y-1 hover:border-brand/35 hover:shadow-[0_16px_40px_-18px_rgba(242,13,24,0.4)] animate-fade-up" style={{ animationDelay: `${(i % 4) * 70}ms` }}>
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand/12 text-brand-strong ring-1 ring-brand/30 transition-transform group-hover:scale-110">
                  <m.icon className="h-5 w-5" />
                </span>
                <h3 className="mt-3 font-display text-[15px] font-bold text-white">{m.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-muted">{m.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= ABOUT ================= */}
      <section id="about" className="scroll-mt-20 py-20">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 lg:grid-cols-2 lg:px-6">
          <div className="animate-fade-up">
            <span className="inline-flex items-center gap-2 rounded-full bg-brand/12 px-3.5 py-1.5 text-xs font-semibold text-brand-strong ring-1 ring-brand/30">
              <span className="h-1.5 w-1.5 rounded-full bg-brand-strong" /> About G∞ Solutions
            </span>
            <h2 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              Innovate. Educate. <span className="text-brand-strong text-glow">Grow.</span>
            </h2>
            <p className="mt-4 max-w-lg text-[15px] leading-relaxed text-muted">
              G∞ Solutions builds premium, intelligent software for schools — bringing students, teachers, parents and administrators onto one secure, beautifully designed platform. Smart School ERP is our flagship product for modern schools.
            </p>
            <div className="mt-8 grid grid-cols-3 gap-6">
              {[
                { v: "16", l: "Integrated Modules" },
                { v: "7", l: "User Roles" },
                { v: "100%", l: "Web Based" },
              ].map((s) => (
                <div key={s.l}>
                  <p className="font-display text-3xl font-extrabold text-brand-strong text-glow">{s.v}</p>
                  <p className="mt-1 text-xs text-muted">{s.l}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 animate-fade-up [animation-delay:120ms]">
            {[
              { icon: ShieldCheck, t: "Role-Based Security", d: "Seven roles from Super Admin to Parent, each with precisely scoped access." },
              { icon: BookOpen, t: "Academic First", d: "Attendance, exams, grades, homework and report cards built in." },
              { icon: IndianRupee, t: "Finance Ready", d: "Fee structures, payment tracking, receipts and pending-fee alerts." },
              { icon: Megaphone, t: "Connected School", d: "Notices and announcements reach teachers, students and parents instantly." },
            ].map((c) => (
              <div key={c.t} className="card p-5">
                <c.icon className="h-6 w-6 text-brand-strong" />
                <h3 className="mt-3 font-display text-sm font-bold text-white">{c.t}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-muted">{c.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= PRICING ================= */}
      <section id="pricing" className="scroll-mt-20 border-y border-line/50 bg-surface/30 py-20">
        <div className="mx-auto max-w-7xl px-4 lg:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full bg-brand/12 px-3.5 py-1.5 text-xs font-semibold text-brand-strong ring-1 ring-brand/30">Pricing</span>
            <h2 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl">Plans for every school</h2>
            <p className="mt-3 text-base text-muted">Start with the live demo today. Paid plans are coming soon.</p>
          </div>
          <div className="mx-auto mt-10 grid max-w-4xl gap-4 md:grid-cols-3">
            {[
              { name: "Starter", price: "$0", period: "demo", desc: "The full ERP as it exists today.", cta: "Get Started", to: "/register", highlight: false, features: ["All 16 modules", "7 role-based logins", "Full CRUD & reports", "Community support"] },
              { name: "Growth", price: "TBA", period: "coming soon", desc: "For growing schools that need more.", cta: "Contact Us", to: "#contact", highlight: true, features: ["Unlimited students & staff", "Parent mobile app", "Advanced analytics", "Priority support"] },
              { name: "Enterprise", price: "Custom", period: "coming soon", desc: "Multi-school groups and districts.", cta: "Contact Us", to: "#contact", highlight: false, features: ["Multi-campus management", "Custom integrations", "Dedicated infrastructure", "SLA-backed support"] },
            ].map((p) => (
              <div key={p.name} className={cn("card relative flex flex-col p-6", p.highlight && "border-brand/40 shadow-[0_0_50px_-18px_rgba(242,13,24,0.5)]")}>
                {p.highlight && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-brand px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white glow-red-sm">Popular</span>
                )}
                <h3 className="font-display text-lg font-bold text-white">{p.name}</h3>
                <p className="mt-2"><span className="font-display text-3xl font-extrabold text-white">{p.price}</span> <span className="text-xs text-muted">/ {p.period}</span></p>
                <p className="mt-2 text-sm text-muted">{p.desc}</p>
                <ul className="mt-4 flex-1 space-y-2">
                  {p.features.map((f) => (
                    <li key={f} className="flex items-center gap-2 text-sm text-muted">
                      <Check className="h-3.5 w-3.5 text-brand-strong" /> {f}
                    </li>
                  ))}
                </ul>
                {p.to.startsWith("/") ? (
                  <Link to={p.to} className={cn("mt-6 inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-bold transition-all active:scale-[0.98]",
                    p.highlight ? "bg-brand text-white glow-red-sm hover:bg-brand-strong" : "border border-line bg-surface text-white hover:border-brand/40 hover:bg-surface-2")}>
                    {p.cta} <ArrowRight className="h-4 w-4" />
                  </Link>
                ) : (
                  <a href={p.to} className="mt-6 inline-flex items-center justify-center gap-1.5 rounded-xl border border-line bg-surface px-4 py-2.5 text-sm font-bold text-white transition-all hover:border-brand/40 hover:bg-surface-2">
                    {p.cta} <ArrowRight className="h-4 w-4" />
                  </a>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= TESTIMONIALS ================= */}
      <section className="mx-auto max-w-7xl px-4 py-20 lg:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full bg-brand/12 px-3.5 py-1.5 text-xs font-semibold text-brand-strong ring-1 ring-brand/30">Testimonials</span>
          <h2 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl">What educators say</h2>
          <p className="mt-3 text-base text-muted">Sample feedback from our demo workspace community.</p>
        </div>
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {[
            { name: "Dr. S. Balan", role: "Principal", text: "Attendance, exams and fees that took our office days now take minutes. The role-based access is exactly what a school needs.", stars: 5 },
            { name: "Anita Sharma", role: "Mathematics Teacher", text: "Marks entry and report cards are effortless. I can see my class timetable and homework at a glance every morning.", stars: 5 },
            { name: "Rajesh Sharma", role: "Parent", text: "I can check my son's attendance, results and fee receipts without calling the school office. Genuinely useful.", stars: 5 },
          ].map((t, i) => (
            <div key={t.name} className="card p-6 animate-fade-up" style={{ animationDelay: `${i * 90}ms` }}>
              <div className="flex gap-1">
                {Array.from({ length: t.stars }).map((_, s) => (
                  <Star key={s} className="h-4 w-4 fill-brand-strong text-brand-strong" />
                ))}
              </div>
              <p className="mt-4 text-sm leading-relaxed text-muted">"{t.text}"</p>
              <div className="mt-5 flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-rose-500 to-rose-800 text-xs font-bold text-white">
                  {t.name.split(" ").map((p) => p[0]).join("").replace(".", "")}
                </span>
                <span>
                  <span className="block text-sm font-bold text-white">{t.name}</span>
                  <span className="block text-xs text-muted">{t.role}</span>
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ================= FAQ + CONTACT ================= */}
      <section className="mx-auto max-w-7xl px-4 pb-20 lg:px-6">
        <div className="grid gap-10 lg:grid-cols-2">
          <div id="faq" className="scroll-mt-20">
            <span className="inline-flex items-center gap-2 rounded-full bg-brand/12 px-3.5 py-1.5 text-xs font-semibold text-brand-strong ring-1 ring-brand/30">FAQ</span>
            <h2 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-white">Questions, answered</h2>
            <div className="mt-6 space-y-3">
              {[
                { q: "What is Smart School ERP?", a: "A complete school management platform with 16 modules — students, teachers, attendance, exams, fees, timetable, library, transport and more — in one dark, premium interface." },
                { q: "Which roles can use it?", a: "Seven roles: Super Admin, School Admin, Principal, Teacher, Student, Parent and Accountant. Each role sees only the modules it needs." },
                { q: "Do I need an account to try it?", a: "Yes — the sign-in page provides one demo account per role with one-click fill, so you can explore every perspective." },
                { q: "Where is my data stored?", a: "This build stores school data in your browser — nothing leaves your device. A hosted PostgreSQL backend is on the roadmap." },
                { q: "Is there a paid plan?", a: "The current workspace is free to explore. Growth and Enterprise plans are coming soon — contact us for early access." },
              ].map((f, i) => (
                <div key={i} className="card overflow-hidden">
                  <button onClick={() => setFaqOpen(faqOpen === i ? null : i)} aria-expanded={faqOpen === i} className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left">
                    <span className="text-sm font-semibold text-foreground">{f.q}</span>
                    <ChevronDown className={cn("h-4 w-4 shrink-0 text-muted transition-transform duration-300", faqOpen === i && "rotate-180 text-brand-strong")} />
                  </button>
                  <div className={cn("grid transition-all duration-300", faqOpen === i ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0")}>
                    <div className="overflow-hidden"><p className="px-5 pb-4 text-sm leading-relaxed text-muted">{f.a}</p></div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div id="contact" className="scroll-mt-20">
            <span className="inline-flex items-center gap-2 rounded-full bg-brand/12 px-3.5 py-1.5 text-xs font-semibold text-brand-strong ring-1 ring-brand/30">Contact</span>
            <h2 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-white">Let's talk</h2>
            <p className="mt-2 text-sm text-muted">Tell us about your school and what you need — we'll get back to you.</p>
            <form onSubmit={sendContact} className="card mt-6 space-y-4 p-6">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="lc-name" className="mb-1.5 block text-sm font-medium text-foreground">Name</label>
                  <input id="lc-name" value={contact.name} onChange={(e) => setContact({ ...contact, name: e.target.value })}
                    placeholder="Your name" className="w-full rounded-xl border border-line bg-surface-2/60 px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted/60 focus:border-brand/60 focus:outline-none focus:ring-2 focus:ring-brand/20" />
                </div>
                <div>
                  <label htmlFor="lc-email" className="mb-1.5 block text-sm font-medium text-foreground">Email</label>
                  <input id="lc-email" type="email" value={contact.email} onChange={(e) => setContact({ ...contact, email: e.target.value })}
                    placeholder="school@example.com" className="w-full rounded-xl border border-line bg-surface-2/60 px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted/60 focus:border-brand/60 focus:outline-none focus:ring-2 focus:ring-brand/20" />
                </div>
              </div>
              <div>
                <label htmlFor="lc-msg" className="mb-1.5 block text-sm font-medium text-foreground">Message</label>
                <textarea id="lc-msg" rows={5} value={contact.message} onChange={(e) => setContact({ ...contact, message: e.target.value })}
                  placeholder="How many students and teachers does your school have?" className="w-full resize-none rounded-xl border border-line bg-surface-2/60 px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted/60 focus:border-brand/60 focus:outline-none focus:ring-2 focus:ring-brand/20" />
              </div>
              <button type="submit" disabled={sending}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand px-4 py-3 text-sm font-bold text-white glow-red-sm transition-all hover:bg-brand-strong active:scale-[0.99] disabled:opacity-60">
                {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Mail className="h-4 w-4" />} Send Message
              </button>
              <p className="text-center text-xs text-muted">This opens your email client with everything pre-filled — no data is stored.</p>
            </form>
          </div>
        </div>
      </section>

      {/* ================= CTA ================= */}
      <section className="mx-auto max-w-7xl px-4 pb-20 lg:px-6">
        <div className="relative overflow-hidden rounded-3xl border border-brand/30 bg-[#120407] px-8 py-14 text-center">
          <div className="pointer-events-none absolute inset-0" style={{ background: "radial-gradient(600px 300px at 50% 120%, rgba(242,13,24,0.35), transparent 65%)" }} />
          <img src="/goo-mark.png" alt="" className="relative mx-auto h-14 w-auto drop-shadow-[0_0_28px_rgba(242,13,24,0.7)]" />
          <h2 className="relative mt-5 font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            Ready for a <span className="text-brand-strong text-glow">smarter school</span>?
          </h2>
          <p className="relative mx-auto mt-3 max-w-md text-base text-muted">Explore the full ERP with a demo login — every module, every role.</p>
          <div className="relative mt-7 flex flex-wrap items-center justify-center gap-4">
            <Link to="/register" className="inline-flex items-center gap-2 rounded-xl bg-brand px-7 py-3 text-sm font-bold text-white glow-red-sm transition-all hover:bg-brand-strong active:scale-[0.98]">
              Get Started <ArrowRight className="h-4 w-4" />
            </Link>
            <Link to="/login" className="inline-flex items-center gap-2 rounded-xl border border-line bg-surface px-7 py-3 text-sm font-semibold text-white transition-all hover:border-brand/40 hover:bg-surface-2">
              Login
            </Link>
          </div>
        </div>
      </section>

      {/* ================= FOOTER ================= */}
      <footer className="border-t border-line/50 bg-[#06070c]">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:grid-cols-2 lg:grid-cols-4 lg:px-6">
          <div>
            <div className="flex items-center gap-2.5">
              <img src="/goo-mark.png" alt="G∞ Solutions" className="h-8 w-auto" />
              <span>
                <span className="block font-display text-base font-bold text-white">G∞ Solutions</span>
                <span className="block text-[9px] font-semibold uppercase tracking-[0.22em] text-muted">Smart School ERP</span>
              </span>
            </div>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-muted">Innovate • Educate • Grow. One platform for students, teachers, academics and school administration.</p>
            <a href="mailto:hello@goosolutions.io" aria-label="Email G∞ Solutions"
              className="mt-4 flex h-9 w-9 items-center justify-center rounded-lg border border-line text-muted transition-all hover:border-brand/40 hover:text-brand-strong">
              <Mail className="h-4 w-4" />
            </a>
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-muted">Modules</p>
            <ul className="mt-4 space-y-2.5 text-sm text-muted">
              {["Student Management", "Attendance", "Examination", "Fee Management", "Timetable"].map((m) => (
                <li key={m}><a href="#solutions" className="transition-colors hover:text-white">{m}</a></li>
              ))}
            </ul>
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-muted">Company</p>
            <ul className="mt-4 space-y-2.5 text-sm text-muted">
              <li><a href="#about" className="transition-colors hover:text-white">About</a></li>
              <li><a href="#pricing" className="transition-colors hover:text-white">Pricing</a></li>
              <li><a href="#faq" className="transition-colors hover:text-white">FAQ</a></li>
              <li><a href="#contact" className="transition-colors hover:text-white">Contact</a></li>
            </ul>
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-muted">Workspace</p>
            <ul className="mt-4 space-y-2.5 text-sm text-muted">
              <li><Link to="/login" className="transition-colors hover:text-white">Login</Link></li>
              <li><Link to="/register" className="transition-colors hover:text-white">Get Started</Link></li>
              <li><Link to="/login" className="transition-colors hover:text-white">Explore demo roles</Link></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-line/50">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-5 lg:px-6">
            <p className="text-xs text-muted">© {new Date().getFullYear()} G∞ Solutions · Smart School ERP. All rights reserved.</p>
            <p className="flex items-center gap-1.5 text-xs text-muted">
              <Lock className="h-3 w-3 text-brand-strong" /> Secure · Role-based · Web based
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}