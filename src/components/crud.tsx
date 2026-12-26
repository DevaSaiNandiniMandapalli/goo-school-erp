import { useEffect, useMemo, useState } from "react";
import { X, Search, Download, ChevronUp, ChevronDown, ChevronLeft, ChevronRight, Inbox } from "lucide-react";
import { cn, initials, avatarColor } from "@/lib/utils";

export function PageHeader({ icon: Icon, title, subtitle, action }: {
  icon: React.ComponentType<{ className?: string }>; title: string; subtitle: string; action?: React.ReactNode;
}) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3 animate-fade-up">
      <div>
        <h1 className="flex items-center gap-2.5 font-display text-2xl font-extrabold tracking-tight text-white">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand/10 text-brand-strong ring-1 ring-brand/20">
            <Icon className="h-5 w-5" />
          </span>
          {title}
        </h1>
        <p className="mt-1 text-sm text-muted">{subtitle}</p>
      </div>
      {action}
    </div>
  );
}

export function SearchBox({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder: string }) {
  return (
    <div className="relative">
      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
      <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} aria-label={placeholder}
        className="w-full rounded-xl border border-line bg-surface-2/60 py-2 pl-9 pr-3 text-sm text-foreground placeholder:text-muted/60 focus:border-brand/50 focus:outline-none focus:ring-2 focus:ring-brand/20 sm:w-64" />
    </div>
  );
}

export function Select({ value, onChange, options, label }: {
  value: string; onChange: (v: string) => void; options: Array<{ value: string; label: string }>; label: string;
}) {
  return (
    <select value={value} onChange={(e) => onChange(e.target.value)} aria-label={label}
      className="rounded-xl border border-line bg-surface-2/60 px-3 py-2 text-sm text-foreground transition-colors focus:border-brand/50 focus:outline-none focus:ring-2 focus:ring-brand/20">
      {options.map((o) => <option key={o.value} value={o.value} className="bg-surface">{o.label}</option>)}
    </select>
  );
}

export function exportCsv(filename: string, rows: Array<Record<string, unknown>>) {
  if (rows.length === 0) return;
  const keys = Object.keys(rows[0]);
  const esc = (v: unknown) => `"${String(v ?? "").split('"').join('""')}"`;
  const csv = [keys.join(","), ...rows.map((r) => keys.map((k) => esc(r[k])).join(","))].join("\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
  const a = document.createElement("a");
  a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
}

export function ExportBtn({ onClick, label = "Export CSV" }: { onClick: () => void; label?: string }) {
  return (
    <button onClick={onClick}
      className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-surface px-3.5 py-2 text-xs font-semibold text-foreground transition-all hover:border-brand/40 hover:bg-surface-2">
      <Download className="h-3.5 w-3.5" /> {label}
    </button>
  );
}

/** Professional avatar: brand-tinted gradient + initials, consistent everywhere. */
export function Avatar({ name, seed, size = 32 }: { name: string; seed?: string; size?: number }) {
  return (
    <span
      className="flex shrink-0 items-center justify-center rounded-full font-bold text-white ring-1 ring-white/10"
      style={{ width: size, height: size, background: avatarColor((seed ?? "") + name), fontSize: Math.round(size * 0.34), boxShadow: "0 2px 8px rgba(0,0,0,0.25)" }}>
      {initials(name)}
    </span>
  );
}

export interface Column<T> {
  key: string;
  label: string;
  render?: (row: T) => React.ReactNode;
  className?: string;
  /** Value used when the column header is clicked for sorting. Defaults to the raw field. */
  sortValue?: (row: T) => string | number;
}

/** Premium data table: sortable headers, pagination, zebra hover, empty state. */
export function DataTable<T extends { id: string }>({ columns, rows, empty = "No records found.", pageSize = 10 }: {
  columns: Array<Column<T>>; rows: T[]; empty?: string; pageSize?: number;
}) {
  const [sort, setSort] = useState<{ key: string; dir: 1 | -1 } | null>(null);
  const [page, setPage] = useState(1);

  const sorted = useMemo(() => {
    if (!sort) return rows;
    const col = columns.find((c) => c.key === sort.key);
    if (!col) return rows;
    const val = (r: T): string | number => {
      if (col.sortValue) return col.sortValue(r);
      const raw = (r as Record<string, unknown>)[col.key];
      return typeof raw === "number" ? raw : String(raw ?? "");
    };
    return [...rows].sort((a, b) => {
      const va = val(a), vb = val(b);
      if (typeof va === "number" && typeof vb === "number") return (va - vb) * sort.dir;
      return String(va).localeCompare(String(vb)) * sort.dir;
    });
  }, [rows, sort, columns]);

  const pages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const safePage = Math.min(page, pages);
  const slice = sorted.slice((safePage - 1) * pageSize, safePage * pageSize);

  useEffect(() => { setPage(1); }, [rows.length]);

  function toggleSort(key: string) {
    setSort((s) => (s?.key === key ? (s.dir === 1 ? { key, dir: -1 } : null) : { key, dir: 1 }));
  }

  return (
    <div>
      <div className="overflow-x-auto rounded-xl border border-line bg-surface/40">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead>
            <tr className="border-b border-line bg-surface-2/70">
              {columns.map((c) => (
                <th key={c.key} className={cn("px-4 py-3 text-xs font-bold uppercase tracking-wider text-muted", c.className)}>
                  <button onClick={() => toggleSort(c.key)} className={cn("inline-flex items-center gap-1 transition-colors hover:text-foreground", sort?.key === c.key && "text-brand-strong")}>
                    {c.label}
                    {sort?.key === c.key
                      ? (sort.dir === 1 ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />)
                      : <span className="inline-block w-3 opacity-30"><ChevronUp className="h-3 w-3" /></span>}
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {slice.length === 0 ? (
              <tr><td colSpan={columns.length} className="px-4 py-10 text-center text-sm text-muted">{empty}</td></tr>
            ) : slice.map((r, i) => (
              <tr key={r.id} className={cn("border-b border-line/60 transition-colors last:border-0 hover:bg-surface-2/40", i % 2 === 1 && "bg-surface-2/20")}>
                {columns.map((c) => (
                  <td key={c.key} className={cn("px-4 py-3 text-foreground", c.className)}>
                    {c.render ? c.render(r) : String((r as Record<string, unknown>)[c.key] ?? "—")}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {sorted.length > pageSize && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-xs text-muted">
          <span>Showing <span className="font-bold text-foreground">{(safePage - 1) * pageSize + 1}–{Math.min(safePage * pageSize, sorted.length)}</span> of <span className="font-bold text-foreground">{sorted.length}</span></span>
          <span className="flex items-center gap-1.5">
            <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={safePage === 1} aria-label="Previous page"
              className="rounded-lg border border-line bg-surface p-1.5 transition-all hover:border-brand/40 disabled:opacity-30"><ChevronLeft className="h-3.5 w-3.5" /></button>
            {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
              <button key={p} onClick={() => setPage(p)}
                className={cn("h-7 w-7 rounded-lg font-bold transition-all", p === safePage ? "bg-brand text-white glow-red-sm" : "border border-line bg-surface hover:border-brand/40")}>{p}</button>
            ))}
            <button onClick={() => setPage((p) => Math.min(pages, p + 1))} disabled={safePage === pages} aria-label="Next page"
              className="rounded-lg border border-line bg-surface p-1.5 transition-all hover:border-brand/40 disabled:opacity-30"><ChevronRight className="h-3.5 w-3.5" /></button>
          </span>
        </div>
      )}
    </div>
  );
}

/** Friendly empty state for cards and grids. */
export function EmptyState({ icon: Icon = Inbox, title, hint }: {
  icon?: React.ComponentType<{ className?: string }>; title: string; hint?: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center animate-fade-up">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-surface-2 text-muted ring-1 ring-line">
        <Icon className="h-6 w-6" />
      </span>
      <p className="mt-3 text-sm font-semibold text-foreground">{title}</p>
      {hint && <p className="mt-1 max-w-xs text-xs text-muted">{hint}</p>}
    </div>
  );
}

export function Modal({ open, onClose, title, children, wide }: {
  open: boolean; onClose: () => void; title: string; children: React.ReactNode; wide?: boolean;
}) {
  useEffect(() => {
    function onKey(e: KeyboardEvent) { if (e.key === "Escape") onClose(); }
    if (open) window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm animate-backdrop-in" onClick={onClose} />
      <div className={cn("relative max-h-[88vh] w-full overflow-y-auto rounded-2xl border border-line bg-surface p-6 shadow-2xl shadow-black/60 animate-scale-in", wide ? "max-w-2xl" : "max-w-md")} role="dialog" aria-modal="true">
        <div className="mb-5 flex items-center justify-between">
          <h3 className="font-display text-lg font-bold text-white">{title}</h3>
          <button onClick={onClose} aria-label="Close" className="rounded-lg p-1.5 text-muted hover:bg-surface-2 hover:text-foreground">
            <X className="h-4 w-4" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export const inputCls = "w-full rounded-xl border border-line bg-surface-2/60 px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted/60 focus:border-brand/60 focus:outline-none focus:ring-2 focus:ring-brand/20";
export const labelCls = "mb-1.5 block text-xs font-semibold uppercase tracking-wide text-muted";

export function Field({ label, children, error }: { label: string; children: React.ReactNode; error?: string }) {
  return (
    <div>
      <span className={labelCls}>{label}</span>
      {children}
      {error && <p className="mt-1 text-xs font-medium text-danger">{error}</p>}
    </div>
  );
}

export function PrimaryBtn({ children, onClick, type, disabled, full }: {
  children: React.ReactNode; onClick?: () => void; type?: "submit" | "button"; disabled?: boolean; full?: boolean;
}) {
  return (
    <button type={type ?? "button"} onClick={onClick} disabled={disabled}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-xl bg-brand px-4 py-2.5 text-sm font-bold text-white glow-red-sm transition-all hover:bg-brand-strong active:scale-[0.98] disabled:opacity-60",
        full && "w-full",
      )}>
      {children}
    </button>
  );
}

export function GhostBtn({ children, onClick }: { children: React.ReactNode; onClick?: () => void }) {
  return (
    <button type="button" onClick={onClick}
      className="inline-flex items-center justify-center gap-2 rounded-xl border border-line bg-surface px-4 py-2.5 text-sm font-semibold text-foreground transition-all hover:border-brand/40 hover:bg-surface-2">
      {children}
    </button>
  );
}

const CHIP_TONES: Record<string, string> = {
  Active: "bg-emerald-500/10 text-emerald-400 ring-emerald-500/25",
  Present: "bg-emerald-500/10 text-emerald-400 ring-emerald-500/25",
  Completed: "bg-emerald-500/10 text-emerald-400 ring-emerald-500/25",
  Paid: "bg-emerald-500/10 text-emerald-400 ring-emerald-500/25",
  Submitted: "bg-emerald-500/10 text-emerald-400 ring-emerald-500/25",
  Admitted: "bg-emerald-500/10 text-emerald-400 ring-emerald-500/25",
  Late: "bg-amber-500/10 text-amber-400 ring-amber-500/25",
  "On Leave": "bg-amber-500/10 text-amber-400 ring-amber-500/25",
  Partial: "bg-amber-500/10 text-amber-400 ring-amber-500/25",
  Interview: "bg-amber-500/10 text-amber-400 ring-amber-500/25",
  Unsaved: "bg-amber-500/10 text-amber-400 ring-amber-500/25",
  Upcoming: "bg-blue-500/10 text-blue-400 ring-blue-500/25",
  Pending: "bg-blue-500/10 text-blue-400 ring-blue-500/25",
  Applied: "bg-blue-500/10 text-blue-400 ring-blue-500/25",
  Saved: "bg-blue-500/10 text-blue-400 ring-blue-500/25",
  Inactive: "bg-surface-2 text-muted ring-line",
  Overdue: "bg-danger/10 text-danger ring-danger/25",
  Rejected: "bg-danger/10 text-danger ring-danger/25",
  Absent: "bg-danger/10 text-danger ring-danger/25",
};

export function StatusChip({ status }: { status: string }) {
  const tone = CHIP_TONES[status] ?? "bg-danger/10 text-danger ring-danger/25";
  return <span className={cn("inline-block rounded-full px-2.5 py-0.5 text-[11px] font-bold ring-1", tone)}>{status}</span>;
}