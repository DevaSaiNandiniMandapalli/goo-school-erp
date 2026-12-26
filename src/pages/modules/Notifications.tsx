import { useMemo, useState } from "react";
import { Bell, Megaphone, Users, IndianRupee, FileSpreadsheet, ClipboardCheck, BookOpenCheck, Library, Bus, Briefcase, Settings, School, CalendarDays, CheckCheck } from "lucide-react";
import { useStore } from "@/lib/store";
import { PageHeader, EmptyState } from "@/components/crud";
import { cn, timeAgo, formatDate } from "@/lib/utils";

const TYPE_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  student: Users, fee: IndianRupee, exam: FileSpreadsheet, attendance: ClipboardCheck,
  homework: BookOpenCheck, library: Library, transport: Bus, staff: Briefcase,
  settings: Settings, class: School, timetable: CalendarDays, notice: Megaphone, admission: Users,
};

export default function Notifications() {
  const { db, user, update } = useStore();
  const [tab, setTab] = useState<"all" | "notices" | "activity">("all");

  const lastRead = db.settings.lastReadAt ?? "";
  const items = useMemo(() => {
    const acts = db.activities.map((a) => ({
      id: "ac" + a.id, kind: "activity" as const, icon: TYPE_ICONS[a.type] ?? Bell,
      title: a.message, sub: a.actor + " · " + timeAgo(a.at), at: a.at, date: a.at,
    }));
    const nts = db.notices.map((n) => ({
      id: "nt" + n.id, kind: "notice" as const, icon: Megaphone,
      title: n.title, sub: n.audience + " · " + formatDate(n.date) + " · " + n.postedBy, at: n.date + "T09:00:00", date: n.date,
    }));
    const merged = [...acts, ...nts].sort((a, b) => b.at.localeCompare(a.at));
    return tab === "all" ? merged : tab === "notices" ? merged.filter((i) => i.kind === "notice") : merged.filter((i) => i.kind === "activity");
  }, [db.activities, db.notices, tab]);

  const unread = items.filter((i) => i.at > lastRead).length;

  function markAllRead() {
    update((d) => { d.settings.lastReadAt = new Date().toISOString(); });
  }

  return (
    <div>
      <PageHeader icon={Bell} title="Notifications" subtitle="School notices and workspace activity"
        action={unread > 0 ? (
          <button onClick={markAllRead} className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-surface px-3.5 py-2 text-xs font-semibold text-foreground transition-all hover:border-brand/40">
            <CheckCheck className="h-3.5 w-3.5 text-brand-strong" /> Mark all read ({unread})
          </button>
        ) : undefined} />

      <div className="mb-4 flex w-fit rounded-xl border border-line bg-surface-2/70 p-1 animate-fade-up">
        {([["all", "All"], ["notices", "Notices"], ["activity", "Activity"]] as const).map(([id, label]) => (
          <button key={id} onClick={() => setTab(id)}
            className={cn("rounded-lg px-4 py-1.5 text-xs font-bold transition-all", tab === id ? "bg-brand text-white glow-red-sm" : "text-muted hover:text-foreground")}>
            {label}
          </button>
        ))}
      </div>

      <div className="card overflow-hidden animate-fade-up" style={{ animationDelay: "80ms" }}>
        <ul className="divide-y divide-line/60">
          {items.slice(0, 30).map((i, idx) => {
            const isUnread = i.at > lastRead;
            return (
              <li key={i.id} className={cn("flex items-start gap-3.5 px-5 py-3.5 transition-colors hover:bg-surface-2/40", idx % 2 === 1 && "bg-surface-2/20")}>
                <span className={cn("mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ring-1",
                  i.kind === "notice" ? "bg-brand/12 text-brand-strong ring-brand/25" : "bg-surface-2 text-muted ring-line")}>
                  <i.icon className="h-4 w-4" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-2">
                    <span className="truncate text-sm font-medium text-foreground">{i.title}</span>
                    {isUnread && <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-brand animate-pulse-dot" aria-label="unread" />}
                  </span>
                  <span className="mt-0.5 block text-xs text-muted">{i.sub}</span>
                </span>
                <span className="shrink-0 rounded-full bg-surface-2 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-muted ring-1 ring-line">{i.kind}</span>
              </li>
            );
          })}
        </ul>
        {items.length === 0 && <EmptyState icon={Bell} title="Nothing here yet" hint="Notices and workspace activity will appear here as they happen." />}
      </div>
    </div>
  );
}