import { useMemo, useState } from "react";
import { Link, NavLink, useNavigate, useLocation } from "react-router-dom";
import {
  LayoutDashboard, Users, GraduationCap, School, ClipboardCheck, CalendarDays, FileSpreadsheet,
  IndianRupee, BookOpenCheck, Megaphone, Library, Bus, Briefcase, BarChart3, UserRound, Settings,
  Menu, X, Search, Bell, LogOut, ChevronDown, LifeBuoy, Building2, UserPlus, Moon, Sun,
  ClipboardList, HelpCircle,
} from "lucide-react";
import { useStore, type UserRec } from "@/lib/store";
import { Toaster, toast } from "@/components/toast";
import { OrbEmblem } from "@/components/visuals";
import { cn, initials, avatarColor, formatDate } from "@/lib/utils";

interface NavItem { to: string; label: string; icon: React.ComponentType<{ className?: string }> }

const SECTIONS: Array<{ label: string; items: NavItem[] }> = [
  {
    label: "Overview",
    items: [
      { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
      { to: "/platform", label: "Platform", icon: Building2 },
    ],
  },
  {
    label: "People & Academics",
    items: [
      { to: "/students", label: "Students", icon: Users },
      { to: "/admissions", label: "Admissions", icon: UserPlus },
      { to: "/teachers", label: "Teachers", icon: GraduationCap },
      { to: "/classes", label: "Classes", icon: School },
      { to: "/attendance", label: "Attendance", icon: ClipboardCheck },
      { to: "/timetable", label: "Timetable", icon: CalendarDays },
      { to: "/exams", label: "Examinations", icon: FileSpreadsheet },
      { to: "/homework", label: "Homework", icon: BookOpenCheck },
      { to: "/library", label: "Library", icon: Library },
    ],
  },
  {
    label: "Finance & Operations",
    items: [
      { to: "/fees", label: "Fees", icon: IndianRupee },
      { to: "/transport", label: "Transport", icon: Bus },
      { to: "/staff", label: "Staff & Payroll", icon: Briefcase },
      { to: "/reports", label: "Reports", icon: BarChart3 },
    ],
  },
  {
    label: "Communication & System",
    items: [
      { to: "/notices", label: "Notices", icon: Megaphone },
      { to: "/portal", label: "My Portal", icon: UserRound },
      { to: "/profile", label: "My Profile", icon: ClipboardList },
      { to: "/notifications", label: "Notifications", icon: Bell },
      { to: "/help", label: "Help Center", icon: HelpCircle },
      { to: "/settings", label: "Settings", icon: Settings },
    ],
  },
];

interface SearchResult { label: string; sub: string; to: string }

export function AppLayout({ user, children }: { user: UserRec; children: React.ReactNode }) {
  const { db, logout, can, theme, setTheme } = useStore();
  const navigate = useNavigate();
  const location = useLocation();
  const [drawer, setDrawer] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [q, setQ] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);

  const nav = useMemo(() => SECTIONS.map((s) => ({ ...s, items: s.items.filter((n) => can(n.to)) })).filter((s) => s.items.length > 0), [can]);

  const results = useMemo<SearchResult[]>(() => {
    const s = q.trim().toLowerCase();
    if (s.length < 2) return [];
    const out: SearchResult[] = [];
    for (const st of db.students) {
      if (out.length >= 6) break;
      if (st.name.toLowerCase().includes(s) || st.admNo.toLowerCase().includes(s))
        out.push({ label: st.name, sub: "Student · " + st.admNo, to: "/students" });
    }
    for (const t of db.staff) {
      if (out.length >= 10) break;
      if (t.name.toLowerCase().includes(s) || t.department.toLowerCase().includes(s))
        out.push({ label: t.name, sub: "Teacher · " + t.department, to: "/teachers" });
    }
    for (const n of db.notices) {
      if (out.length >= 12) break;
      if (n.title.toLowerCase().includes(s)) out.push({ label: n.title, sub: "Notice", to: "/notices" });
    }
    for (const b of db.books) {
      if (out.length >= 14) break;
      if (b.title.toLowerCase().includes(s)) out.push({ label: b.title, sub: "Library book", to: "/library" });
    }
    return out;
  }, [q, db]);

  const recentNotices = db.notices.slice(0, 5);
  const freshNotices = db.notices.filter((n) => Date.now() - new Date(n.date + "T00:00:00").getTime() < 7 * 86400000).length;

  const sidebar = (
    <div className="flex h-full flex-col bg-[var(--sidebar)]">
      <div className="flex h-[68px] items-center border-b border-line px-5">
        <Link to="/" className="flex items-center gap-3">
          <img src="/goo-mark.png" alt="G∞ Solutions" className="h-10 w-auto drop-shadow-[0_0_14px_rgba(242,13,24,0.6)]" />
          <span>
            <span className="block font-display text-[15px] font-bold leading-none tracking-tight text-white">G∞ Solutions</span>
            <span className="mt-1.5 block text-[8px] font-semibold uppercase tracking-[0.22em] text-muted">Smart School ERP</span>
          </span>
        </Link>
      </div>

      <nav className="flex-1 space-y-4 overflow-y-auto px-3 py-4" aria-label="Main navigation">
        {nav.map((section) => (
          <div key={section.label}>
            <p className="mb-1.5 px-3.5 text-[9px] font-bold uppercase tracking-[0.18em] text-muted/70">{section.label}</p>
            <div className="space-y-1">
              {section.items.map((n) => (
                <NavLink key={n.to} to={n.to} onClick={() => setDrawer(false)}
                  className={({ isActive }) => cn(
                    "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all",
                    isActive
                      ? "bg-gradient-to-r from-brand to-[#9e0a10] font-semibold text-white glow-red-sm"
                      : "text-muted hover:bg-surface-2 hover:text-foreground",
                  )}>
                  <n.icon className="h-[18px] w-[18px]" />
                  {n.label}
                  {n.to === "/notices" && freshNotices > 0 && (
                    <span className="ml-auto flex h-5 min-w-[20px] items-center justify-center rounded-full bg-brand px-1.5 text-[10px] font-bold text-white glow-red-sm">{freshNotices}</span>
                  )}
                </NavLink>
              ))}
            </div>
          </div>
        ))}
      </nav>

      <div className="p-4">
        <div className="panel-dark relative overflow-hidden rounded-2xl border border-brand/25 bg-[#120407] p-4 text-center">
          <div className="pointer-events-none absolute inset-0" style={{ background: "radial-gradient(220px 120px at 50% 0%, rgba(242,13,24,0.28), transparent 65%)" }} />
          <div className="relative mx-auto h-20 w-20">
            <div className="absolute inset-0 -m-2.5 rounded-full border border-brand/25" aria-hidden />
            <OrbEmblem className="h-20 w-20 animate-breathe" />
          </div>
          <p className="relative mt-2 font-display text-sm font-bold text-white">Smart School ERP Pro</p>
          <p className="relative mt-1 text-[11px] leading-snug text-muted">Multi-school, AI insights & mobile app</p>
          <button onClick={() => toast("info", "ERP Pro is coming soon — you're on the early access list.")}
            className="relative mt-3 w-full rounded-lg bg-brand py-2 text-xs font-bold text-white glow-red-sm transition-all hover:bg-brand-strong active:scale-[0.98]">
            Upgrade to Pro
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[248px] border-r border-line bg-[var(--sidebar)]/95 backdrop-blur lg:block">{sidebar}</aside>

      {drawer && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm animate-backdrop-in" onClick={() => setDrawer(false)} />
          <aside className="absolute inset-y-0 left-0 w-72 border-r border-line bg-[var(--sidebar)] shadow-2xl animate-fade-up">{sidebar}</aside>
          <button onClick={() => setDrawer(false)} aria-label="Close menu" className="absolute right-4 top-4 rounded-lg bg-surface-2 p-2 text-foreground ring-1 ring-line hover:bg-line">
            <X className="h-5 w-5" />
          </button>
        </div>
      )}

      <div className="lg:pl-[248px]">
        <header className="sticky top-0 z-30 flex h-[68px] items-center gap-3 border-b border-line bg-[var(--sidebar)]/90 px-4 backdrop-blur lg:px-6">
          <button onClick={() => setDrawer(true)} aria-label="Open menu" className="rounded-lg p-2 text-muted hover:bg-surface-2 hover:text-foreground lg:hidden">
            <Menu className="h-5 w-5" />
          </button>

          {/* global search */}
          <div className="relative w-full max-w-xs sm:max-w-sm">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              value={q}
              onChange={(e) => { setQ(e.target.value); setSearchOpen(true); }}
              onFocus={() => setSearchOpen(true)}
              onBlur={() => setTimeout(() => setSearchOpen(false), 150)}
              placeholder="Search students, teachers, notices…"
              aria-label="Global search"
              className="w-full rounded-xl border border-line bg-surface-2/60 py-2 pl-10 pr-4 text-sm text-foreground placeholder:text-muted/60 focus:border-brand/50 focus:outline-none focus:ring-2 focus:ring-brand/20"
            />
            {searchOpen && results.length > 0 && (
              <div className="absolute left-0 right-0 top-full z-40 mt-2 overflow-hidden rounded-xl border border-line bg-surface shadow-2xl shadow-black/60 animate-fade-up">
                {results.map((r, i) => (
                  <button key={r.to + r.label + i} onMouseDown={() => { navigate(r.to); setQ(""); setSearchOpen(false); }}
                    className="flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left hover:bg-surface-2">
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-medium text-foreground">{r.label}</span>
                      <span className="block text-xs text-muted">{r.sub}</span>
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="flex-1" />

          {/* theme toggle */}
          <button onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"} title={theme === "dark" ? "Light mode" : "Dark mode"}
            className="rounded-lg p-2 text-muted transition-colors hover:bg-surface-2 hover:text-foreground">
            {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </button>

          {/* notifications */}
          <div className="relative">
            <button onClick={() => setNotifOpen((s) => !s)} aria-label="Notifications" aria-expanded={notifOpen}
              className="relative rounded-lg p-2 text-muted transition-colors hover:bg-surface-2 hover:text-foreground">
              <Bell className="h-5 w-5" />
              {freshNotices > 0 && <span className="absolute right-1 top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-brand px-1 text-[9px] font-bold text-white glow-red-sm">{freshNotices}</span>}
            </button>
            {notifOpen && (
              <div className="absolute right-0 top-full z-40 mt-2 w-80 overflow-hidden rounded-xl border border-line bg-surface shadow-2xl shadow-black/60 animate-fade-up">
                <p className="border-b border-line px-4 py-3 text-sm font-bold text-white">Notice Board</p>
                <div className="max-h-72 overflow-y-auto">
                  {recentNotices.map((n) => (
                    <button key={n.id} onClick={() => { setNotifOpen(false); navigate("/notices"); }} className="block w-full border-b border-line/60 px-4 py-3 text-left hover:bg-surface-2/60">
                      <p className="truncate text-sm font-medium text-foreground">{n.title}</p>
                      <p className="mt-0.5 text-xs text-muted">{formatDate(n.date)} · {n.audience}</p>
                    </button>
                  ))}
                </div>
                <div className="grid grid-cols-2 divide-x divide-line border-t border-line bg-surface-2/60">
                  <Link to="/notices" onClick={() => setNotifOpen(false)} className="px-4 py-2.5 text-center text-xs font-semibold text-brand-strong hover:underline">All notices</Link>
                  <Link to="/notifications" onClick={() => setNotifOpen(false)} className="px-4 py-2.5 text-center text-xs font-semibold text-brand-strong hover:underline">Notifications</Link>
                </div>
              </div>
            )}
          </div>

          {/* profile */}
          <div className="relative">
            <button onClick={() => setProfileOpen((s) => !s)} aria-expanded={profileOpen}
              className="flex items-center gap-2.5 rounded-xl border border-line bg-surface px-2.5 py-1.5 transition-all hover:border-brand/40">
              <span className="flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold text-white ring-1 ring-white/10" style={{ background: avatarColor(user.name + user.role) }}>
                {initials(user.name)}
              </span>
              <span className="hidden text-left sm:block">
                <span className="block text-xs font-bold leading-tight text-white">{user.name}</span>
                <span className="block text-[10px] leading-tight text-muted">{user.role}</span>
              </span>
              <ChevronDown className="hidden h-3.5 w-3.5 text-muted sm:block" />
            </button>
            {profileOpen && (
              <div className="absolute right-0 top-full z-40 mt-2 w-56 overflow-hidden rounded-xl border border-line bg-surface shadow-2xl shadow-black/60 animate-fade-up">
                <div className="border-b border-line px-4 py-3">
                  <p className="text-sm font-bold text-white">{user.name}</p>
                  <p className="text-xs text-muted">{user.email}</p>
                  <span className="mt-1.5 inline-block rounded-full bg-brand/15 px-2 py-0.5 text-[10px] font-bold text-brand-strong ring-1 ring-brand/30">{user.role}</span>
                </div>
                {([["/profile", "My Profile", ClipboardList], ["/notifications", "Notifications", Bell], ["/help", "Help Center", LifeBuoy]] as const).map(([to, label, Icon]) => (
                  <button key={to} onClick={() => { setProfileOpen(false); navigate(to); }}
                    className="flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-sm text-muted hover:bg-surface-2 hover:text-foreground">
                    <Icon className="h-4 w-4" /> {label}
                  </button>
                ))}
                <button onClick={() => { setProfileOpen(false); toast("info", "Demo workspace — one account per role. Sign out and use another demo account to switch roles."); }}
                  className="flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-sm text-muted hover:bg-surface-2 hover:text-foreground">
                  <LifeBuoy className="h-4 w-4" /> Switch role
                </button>
                <button onClick={() => { logout(); navigate("/login"); }}
                  className="flex w-full items-center gap-2.5 border-t border-line px-4 py-2.5 text-left text-sm text-danger hover:bg-danger/10">
                  <LogOut className="h-4 w-4" /> Logout
                </button>
              </div>
            )}
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1440px] px-4 py-6 lg:px-6 lg:py-7">
          <div key={location.pathname} className="animate-page-in">{children}</div>
        </main>
      </div>

      <Toaster />
    </div>
  );
}