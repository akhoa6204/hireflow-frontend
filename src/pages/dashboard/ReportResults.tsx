import { Link } from "react-router-dom";
import { EmptyRow, HiredBar, KpiStrip, Section } from "../../components/erp";
import { downloadCsv } from "../../lib/csv";
import { displayLabel } from "../../lib/labels";
import { stageLabels } from "../applications/stages";
import { FunnelChart } from "./FunnelChart";
import type { ReportData } from "./report-types";

const ownerStages = ["SCREENING", "INTERVIEW", "EVALUATION", "OFFER", "HIRED", "REJECTED"] as const;

export function conversion(data: ReportData) {
  return data.totals.applications ? Math.round((data.totals.hired / data.totals.applications) * 1000) / 10 : null;
}

export function ownerRows(data: ReportData) {
  const rows = new Map<string, { name: string; counts: Record<string, number>; total: number }>();
  for (const row of data.owners) {
    const entry = rows.get(row.ownerId) ?? { name: row.ownerName || "Chưa có tên", counts: {}, total: 0 };
    entry.counts[row.status] = (entry.counts[row.status] ?? 0) + row._count._all;
    entry.total += row._count._all;
    rows.set(row.ownerId, entry);
  }
  return [...rows.values()].sort((a, b) => b.total - a.total || a.name.localeCompare(b.name, "vi"));
}

function ShareBars({ rows, empty }: { rows: { label: string; count: number }[]; empty: string }) {
  const total = rows.reduce((sum, row) => sum + row.count, 0);
  if (!total) return <EmptyRow>{empty}</EmptyRow>;
  return (
    <dl className="m-0 grid gap-3 pt-4">
      {rows.map((row) => {
        const share = Math.round((row.count / total) * 100);
        return (
          <div key={row.label} className="grid grid-cols-[7rem_minmax(0,1fr)_2.5rem_3rem] items-center gap-3 text-sm">
            <dt className="truncate text-ink">{row.label}</dt>
            <dd className="m-0 h-3 bg-slate-100" aria-hidden="true">
              <span className="block h-full bg-accent" style={{ width: `${share}%` }} />
            </dd>
            <dd className="m-0 text-right font-semibold tabular-nums text-ink">{row.count}</dd>
            <dd className="m-0 text-right font-mono text-xs text-muted">{share}%</dd>
          </div>
        );
      })}
    </dl>
  );
}

const th = "whitespace-nowrap px-3 py-2.5 font-normal";
const td = "px-3 py-2.5";

export function ReportResults({ data, mine }: { data: ReportData; mine: boolean }) {
  const rate = conversion(data);
  const owners = ownerRows(data);
  const jobs = [...data.jobs].sort((a, b) => b.applications - a.applications || a.job.title.localeCompare(b.job.title, "vi"));

  return (
    <div className="grid gap-8">
      <KpiStrip
        items={[
          { label: "Hồ sơ mới", value: data.totals.applications },
          { label: "Đang xử lý", value: data.totals.active, note: "Sàng lọc đến Đề nghị" },
          { label: "Đã tuyển", value: data.totals.hired, tone: data.totals.hired ? "good" : "muted", note: `${data.totals.rejected} từ chối hoặc rút` },
          {
            label: "Thời gian tuyển TB",
            value: data.timeToHire.avgDays === null ? null : `${data.timeToHire.avgDays.toLocaleString("vi-VN")} ngày`,
            note: data.timeToHire.hires ? `Từ ${data.timeToHire.hires} lượt tuyển` : "Chưa có lượt tuyển",
          },
          { label: "Tỉ lệ chuyển đổi", value: rate === null ? null : `${rate.toLocaleString("vi-VN")}%`, note: "Đã tuyển / hồ sơ mới" },
        ]}
      />

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <Section title="Phễu tuyển dụng">
          <FunnelChart rows={data.funnel} />
        </Section>
        <div className="grid content-start gap-8">
          <Section title="Đã tuyển theo nguồn">
            <ShareBars
              rows={data.hiredBySource.map((row) => ({ label: displayLabel(row.source), count: row.count }))}
              empty="Chưa có lượt tuyển trong kỳ."
            />
          </Section>
          <Section title="Hồ sơ tiếp nhận theo nguồn">
            <ShareBars
              rows={[...data.sources].sort((a, b) => b._count._all - a._count._all).map((row) => ({ label: displayLabel(row.source), count: row._count._all }))}
              empty="Chưa có hồ sơ tiếp nhận tự động trong kỳ."
            />
          </Section>
        </div>
      </div>

      <Section title="Theo vị trí tuyển dụng">
        {jobs.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[40rem] border-collapse text-sm">
              <thead>
                <tr className="border-b border-accent text-left font-mono text-[11px] uppercase tracking-[0.1em] text-muted">
                  <th scope="col" className={th}>Vị trí</th>
                  <th scope="col" className={`${th} text-right`}>Hồ sơ mới</th>
                  <th scope="col" className={`${th} text-right`}>Tuyển trong kỳ</th>
                  <th scope="col" className={th}>Chỉ tiêu</th>
                  <th scope="col" className={th}>Trạng thái</th>
                </tr>
              </thead>
              <tbody>
                {jobs.map((row) => (
                  <tr key={row.jobGroupId} className="border-b border-line hover:bg-canvas">
                    <td className={td}>
                      <Link to={`/jobs/${row.job.id}`} className="font-semibold text-ink no-underline hover:underline">{row.job.title}</Link>
                      {row.job.code && <span className="ml-2 font-mono text-[11px] text-muted">{row.job.code}</span>}
                    </td>
                    <td className={`${td} text-right tabular-nums`}>{row.applications}</td>
                    <td className={`${td} text-right tabular-nums`}>{row.hired}</td>
                    <td className={td}><HiredBar hired={row.hiredAllTime} quota={row.quota} /></td>
                    <td className={`${td} whitespace-nowrap`}>{displayLabel(row.job.status)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyRow>Nhóm chưa có vị trí đang hoạt động.</EmptyRow>
        )}
      </Section>

      {!mine && (
        <Section title="Theo người phụ trách">
          {owners.length ? (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[44rem] border-collapse text-sm">
                <thead>
                  <tr className="border-b border-accent text-left font-mono text-[11px] uppercase tracking-[0.1em] text-muted">
                    <th scope="col" className={th}>Người phụ trách</th>
                    {ownerStages.map((stage) => (
                      <th key={stage} scope="col" className={`${th} text-right`}>{stageLabels[stage]}</th>
                    ))}
                    <th scope="col" className={`${th} text-right`}>Tổng</th>
                  </tr>
                </thead>
                <tbody>
                  {owners.map((row) => (
                    <tr key={row.name} className="border-b border-line">
                      <td className={`${td} font-semibold`}>{row.name}</td>
                      {ownerStages.map((stage) => (
                        <td key={stage} className={`${td} text-right tabular-nums ${row.counts[stage] ? "" : "text-muted"}`}>{row.counts[stage] ?? 0}</td>
                      ))}
                      <td className={`${td} text-right font-semibold tabular-nums`}>{row.total}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <EmptyRow>Chưa có hồ sơ trong kỳ.</EmptyRow>
          )}
        </Section>
      )}
    </div>
  );
}

export function exportReport(data: ReportData, label: string) {
  const rows: (string | number | null)[][] = [
    ["Tổng quan", "Hồ sơ mới", data.totals.applications],
    ["Tổng quan", "Đang xử lý", data.totals.active],
    ["Tổng quan", "Đã tuyển", data.totals.hired],
    ["Tổng quan", "Thời gian tuyển TB (ngày)", data.timeToHire.avgDays],
    ...data.funnel.map((row) => ["Phễu", stageLabels[row.stage] ?? row.stage, row.count]),
    ...data.hiredBySource.map((row) => ["Đã tuyển theo nguồn", displayLabel(row.source), row.count]),
    ...data.jobs.map((row) => ["Vị trí", row.job.title, row.applications]),
    ...ownerRows(data).map((row) => ["Người phụ trách", row.name, row.total]),
  ];
  downloadCsv(`bao-cao-tuyen-dung${label ? "-" + label.replace(/[^\d]+/g, "-").replace(/^-|-$/g, "") : ""}.csv`, ["Nhóm", "Mục", "Giá trị"], rows);
}
