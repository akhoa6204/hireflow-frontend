export type Kpi = {
  label: string;
  value: string | number | null;
  note?: string;
  tone?: "muted" | "good" | "warn";
};

const noteTone = { muted: "text-muted", good: "text-accent", warn: "text-[#c2410c]" };

/** A row of key figures between two ink rules. */
export function KpiStrip({ items }: { items: Kpi[] }) {
  const columns = items.length >= 5 ? "lg:grid-cols-5" : "lg:grid-cols-4";
  return (
    <dl className={`m-0 grid grid-cols-2 border-y border-accent sm:grid-cols-3 ${columns}`}>
      {items.map((item) => (
        <div key={item.label} className="min-w-0 border-b border-line px-4 py-4 last:border-b-0 sm:px-5 lg:border-b-0 lg:border-r lg:last:border-r-0">
          <dt className="truncate font-mono text-[11px] uppercase tracking-[0.12em] text-muted">{item.label}</dt>
          <dd className="m-0 mt-1 text-3xl font-bold leading-tight tracking-tight tabular-nums text-ink sm:text-4xl">
            {typeof item.value === "number" ? item.value.toLocaleString("vi-VN") : (item.value ?? "—")}
          </dd>
          {item.note && <p className={`m-0 mt-1 text-xs ${noteTone[item.tone ?? "muted"]}`}>{item.note}</p>}
        </div>
      ))}
    </dl>
  );
}
