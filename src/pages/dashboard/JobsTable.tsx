import { Link } from "react-router-dom";
import { Chip, EmptyRow } from "../../components/erp";
import { daysFrom, shortDate } from "./format";
import type { JobRow } from "./types";

const pipeline = ["SCREENING", "INTERVIEW", "EVALUATION", "OFFER"] as const;

export function JobsTable({ rows }: { rows: JobRow[] }) {
  if (!rows.length) return <EmptyRow>Chưa có vị trí đang tuyển.</EmptyRow>;
  return (
    <>
    <ul className="m-0 list-none p-0 sm:hidden">
      {rows.map((row) => {
        const left = row.deadline ? daysFrom(row.deadline) : null;
        return (
          <li key={row.jobGroupId} className="border-b border-line py-3">
            <div className="flex items-baseline justify-between gap-3">
              <Link to={`/jobs/${row.id}`} className="min-w-0 truncate font-semibold text-ink no-underline">{row.title}</Link>
              <span className="shrink-0 font-mono text-xs tabular-nums">{row.hired}/{row.quota}</span>
            </div>
            <p className="m-0 mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs text-muted">
              <span>{row.code}</span>
              <span>{pipeline.map((stage) => row.stages[stage] ?? 0).join(" · ")}</span>
              {left !== null && left <= 14 && <Chip tone="red">{left < 0 ? "Quá hạn" : `Còn ${left} ngày`}</Chip>}
            </p>
          </li>
        );
      })}
    </ul>
    <div className="hidden overflow-x-auto sm:block">
      <table className="w-full min-w-[40rem] border-collapse text-sm">
        <thead>
          <tr className="border-b border-accent text-left font-mono text-[11px] uppercase tracking-[0.1em] text-muted">
            <th scope="col" className="whitespace-nowrap px-3 py-2.5 font-normal">Mã</th>
            <th scope="col" className="whitespace-nowrap px-3 py-2.5 font-normal">Vị trí</th>
            <th scope="col" className="whitespace-nowrap px-3 py-2.5 font-normal" title="Sàng lọc · Phỏng vấn · Đánh giá · Đề nghị">Lọc · PV · ĐG · ĐN</th>
            <th scope="col" className="whitespace-nowrap px-3 py-2.5 font-normal">Đã tuyển</th>
            <th scope="col" className="whitespace-nowrap px-3 py-2.5 font-normal">Đã mở</th>
            <th scope="col" className="whitespace-nowrap px-3 py-2.5 font-normal">Hạn</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => {
            const left = row.deadline ? daysFrom(row.deadline) : null;
            const share = row.quota ? Math.min(100, (row.hired / row.quota) * 100) : 0;
            return (
              <tr key={row.jobGroupId} className="border-b border-line">
                <td className="whitespace-nowrap px-3 py-2.5 font-mono text-xs text-ink">{row.code}</td>
                <td className="px-3 py-2.5 font-semibold">
                  <Link to={`/jobs/${row.id}`} className="text-ink no-underline hover:underline">{row.title}</Link>
                </td>
                <td className="whitespace-nowrap px-3 py-2.5 font-mono text-xs text-ink">
                  {pipeline.map((stage) => row.stages[stage] ?? 0).join(" · ")}
                </td>
                <td className="px-3 py-2.5">
                  <span className="flex items-center gap-2">
                    <span className="h-1.5 w-16 bg-slate-100" aria-hidden="true">
                      <span className="block h-full bg-accent" style={{ width: `${share}%` }} />
                    </span>
                    <span className="font-mono text-xs tabular-nums">{row.hired}/{row.quota}</span>
                  </span>
                </td>
                <td className="whitespace-nowrap px-3 py-2.5 font-mono text-xs">{-daysFrom(row.createdAt)} ngày</td>
                <td className="whitespace-nowrap px-3 py-2.5 text-xs">
                  {left === null ? "—" : left < 0 ? <Chip tone="red">Quá hạn</Chip> : left <= 14 ? <Chip tone="red">Còn {left} ngày</Chip> : shortDate(row.deadline!)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
    </>
  );
}
