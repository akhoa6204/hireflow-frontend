import { stageLabels } from "../applications/stages";

export function FunnelChart({ rows }: { rows: { stage: string; count: number }[] }) {
  const top = rows[0]?.count ?? 0;
  if (!top) return <p className="m-0 py-4 text-sm text-muted">Chưa có hồ sơ mới trong kỳ này.</p>;
  return (
    <>
      <dl className="m-0 grid gap-3 pt-4">
        {rows.map((row) => {
          const share = top ? Math.round((row.count / top) * 100) : 0;
          return (
            <div key={row.stage} className="grid grid-cols-[5.5rem_minmax(0,1fr)_2.5rem_3rem] items-center gap-3 text-sm">
              <dt className="text-ink">{stageLabels[row.stage]}</dt>
              <dd className="m-0 h-4 bg-slate-100" aria-hidden="true">
                <span className={`block h-full ${row.stage === "HIRED" ? "bg-accent" : "bg-accent"}`} style={{ width: `${share}%` }} />
              </dd>
              <dd className="m-0 text-right font-semibold tabular-nums text-ink">{row.count}</dd>
              <dd className="m-0 text-right font-mono text-xs text-muted">{share}%</dd>
            </div>
          );
        })}
      </dl>
      <p className="m-0 mt-4 text-xs text-muted">Tỉ lệ so với số hồ sơ vào vòng Sàng lọc trong kỳ.</p>
    </>
  );
}
