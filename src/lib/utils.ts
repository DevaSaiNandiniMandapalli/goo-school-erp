export function cn(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ");
}

export function initials(name: string): string {
  return name.split(" ").map((p) => p[0]).filter(Boolean).slice(0, 2).join("").toUpperCase();
}

const AVATAR_COLORS = ["#dc2626", "#4f46e5", "#047857", "#b45309", "#7c3aed", "#0e7490", "#be185d", "#4d7c0f"];
export function avatarColor(seed: string): string {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  return AVATAR_COLORS[h % AVATAR_COLORS.length];
}

export function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

export function formatDate(iso: string): string {
  if (!iso) return "—";
  const d = new Date(iso.length === 10 ? iso + "T00:00:00" : iso.replace(" ", "T"));
  if (isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export function timeAgo(ts: string): string {
  const then = new Date(ts.replace(" ", "T")).getTime();
  if (isNaN(then)) return ts;
  const mins = Math.max(1, Math.round((Date.now() - then) / 60000));
  if (mins < 60) return mins + "m ago";
  const hours = Math.round(mins / 60);
  if (hours < 24) return hours + "h ago";
  return Math.round(hours / 24) + "d ago";
}

export function uid(prefix: string): string {
  return prefix + "-" + Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-4);
}

export function nowStamp(): string {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, "0");
  return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate()) + " " + p(d.getHours()) + ":" + p(d.getMinutes()) + ":" + p(d.getSeconds());
}

export function GB(n: number): string {
  return n >= 1 ? n.toFixed(1) + " GB" : Math.round(n * 1024) + " MB";
}

export function inr(n: number): string {
  return "₹" + n.toLocaleString("en-IN", { maximumFractionDigits: 0 });
}

export function grade(pct: number): { g: string; tone: string } {
  if (pct >= 90) return { g: "A+", tone: "text-emerald-400 bg-emerald-500/10 ring-emerald-500/25" };
  if (pct >= 80) return { g: "A", tone: "text-emerald-400 bg-emerald-500/10 ring-emerald-500/25" };
  if (pct >= 70) return { g: "B", tone: "text-blue-400 bg-blue-500/10 ring-blue-500/25" };
  if (pct >= 60) return { g: "C", tone: "text-amber-400 bg-amber-500/10 ring-amber-500/25" };
  if (pct >= 50) return { g: "D", tone: "text-orange-400 bg-orange-500/10 ring-orange-500/25" };
  return { g: "F", tone: "text-danger bg-danger/10 ring-danger/25" };
}
