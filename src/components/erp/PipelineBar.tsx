const stages = ["SCREENING", "INTERVIEW", "EVALUATION", "OFFER"] as const;
const shades = ["bg-ink", "bg-slate-600", "bg-slate-400", "bg-slate-300"];

/** Stacked bar of active pipeline stages, with "5 · 3 · 2 · 1 · N hồ sơ" under it. */
export function PipelineBar({ counts, total }: { counts: Partial<Record<string, number>>; total?: number }) {
  const values = stages.map((stage) => counts[stage] ?? 0);
  const active = values.reduce((sum, value) => sum + value, 0);
  return (
    <div className="w-44" title="Sàng lọc · Phỏng vấn · Đánh giá · Đề nghị">
      <div className="flex h-2 bg-slate-100" aria-hidden="true">
        {values.map((value, index) =>
          value ? <span key={stages[index]} className={shades[index]} style={{ width: `${(value / Math.max(active, 1)) * 100}%` }} /> : null,
        )}
      </div>
      <p className="m-0 mt-1 whitespace-nowrap font-mono text-[11px] text-ink">
        {values.join(" · ")} · {total ?? active} hồ sơ
      </p>
    </div>
  );
}

export function HiredBar({ hired, quota }: { hired: number; quota: number }) {
  return (
    <span className="flex items-center gap-2">
      <span className="h-1.5 w-14 bg-slate-100" aria-hidden="true">
        <span className="block h-full bg-accent" style={{ width: `${quota ? Math.min(100, (hired / quota) * 100) : 0}%` }} />
      </span>
      <span className="font-mono text-xs tabular-nums">{hired}/{quota}</span>
    </span>
  );
}
