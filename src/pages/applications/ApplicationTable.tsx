import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Chip, EmptyRow, stageTones } from "../../components/erp";
import { ConfirmActionDialog } from "../../components/ui/ConfirmActionDialog";
import { useAction } from "../../hooks/useRequests";
import { displayLabel } from "../../lib/labels";
import { api } from "../../services/http";
import type { Row } from "../../services/types";
import { pipelineActions, stageLabels } from "./stages";

const DAY = 24 * 60 * 60 * 1000;
const STALE_DAYS = 7;

function initials(name = "") {
  const parts = name.trim().split(/\s+/);
  return ((parts[0]?.[0] ?? "") + (parts.length > 1 ? parts.at(-1)![0] : "")).toUpperCase();
}

function updated(value: string) {
  const days = Math.floor((Date.now() - Date.parse(value)) / DAY);
  if (days <= 0) return "Hôm nay";
  if (days === 1) return "Hôm qua";
  if (days < 7) return `${days} ngày`;
  return `${Math.floor(days / 7)} tuần`;
}

function active(status: string) {
  return Boolean(pipelineActions[status]);
}

type Bulk = { kind: "stage"; to: string } | { kind: "owner"; to: string } | { kind: "reject" };

export function ApplicationTable({
  rows,
  total,
  page,
  lead,
  actorId,
  owners,
  detailState,
}: {
  rows: Row[];
  total?: number;
  page: number;
  lead: boolean;
  actorId: string;
  owners: [string, string][];
  detailState: unknown;
}) {
  const navigate = useNavigate();
  const [selected, setSelected] = useState<string[]>([]);
  const [pending, setPending] = useState<Bulk | null>(null);
  const [report, setReport] = useState("");
  const action = useAction();
  const visible = selected.filter((id) => rows.some((row) => row.id === id));
  const chosen = rows.filter((row) => visible.includes(row.id));
  const editable = (row: Row) => lead || row.ownerId === actorId;
  const allChecked = rows.length > 0 && visible.length === rows.length;
  const commonNext = chosen.length
    ? (pipelineActions[chosen[0].status] ?? []).filter(
        (stage) =>
          ["INTERVIEW", "EVALUATION"].includes(stage) || (stage === "HIRED" && lead),
      ).filter((stage) => chosen.every((row) => pipelineActions[row.status]?.includes(stage)))
    : [];

  if (!rows.length) return <EmptyRow>Không có hồ sơ phù hợp bộ lọc.</EmptyRow>;

  async function runBulk(bulk: Bulk) {
    const targets = chosen.filter(editable);
    const failures: string[] = [];
    await action.run(async () => {
      for (const row of targets) {
        try {
          if (bulk.kind === "owner") await api(`/applications/${row.id}/owner`, "PUT", { recruiterId: bulk.to });
          else await api(`/applications/${row.id}/transition`, "POST", { to: bulk.kind === "reject" ? "REJECTED" : bulk.to });
        } catch (error) {
          failures.push(`${row.candidate?.fullName}: ${error instanceof Error ? error.message : String(error)}`);
        }
      }
      if (failures.length === targets.length && targets.length) throw new Error(failures[0]);
    });
    setReport(
      failures.length
        ? `Đã cập nhật ${targets.length - failures.length}/${targets.length} hồ sơ. Chưa cập nhật được: ${failures.join("; ")}`
        : "",
    );
    setSelected([]);
    setPending(null);
  }

  const toggle = (id: string, on: boolean) =>
    setSelected((current) => (on ? [...new Set([...current, id])] : current.filter((item) => item !== id)));
  const start = (page - 1) * 20 + 1;

  return (
    <div className="grid gap-3">
      {visible.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 bg-ink px-4 py-3 text-white" role="region" aria-label="Thao tác hàng loạt">
          <strong className="mr-2 text-sm">{visible.length} hồ sơ đã chọn</strong>
          {commonNext.map((stage) => (
            <BulkButton key={stage} onClick={() => setPending({ kind: "stage", to: stage })}>Chuyển sang {stageLabels[stage]}</BulkButton>
          ))}
          {lead && (
            <label className="inline-flex min-h-8 items-center gap-2 border border-solid border-white/40 px-2 text-sm">
              <span>Chuyển người phụ trách</span>
              <select
                value=""
                onChange={(event) => event.target.value && setPending({ kind: "owner", to: event.target.value })}
                className="border-0 bg-ink text-sm text-white"
              >
                <option value="">Chọn…</option>
                {owners.map(([id, name]) => (
                  <option key={id} value={id}>{name}</option>
                ))}
              </select>
            </label>
          )}
          {chosen.every((row) => active(row.status)) && (
            <BulkButton danger onClick={() => setPending({ kind: "reject" })}>Từ chối</BulkButton>
          )}
          <button type="button" onClick={() => setSelected([])} className="ml-auto border-0 bg-transparent text-sm text-white underline">
            Bỏ chọn
          </button>
        </div>
      )}
      {report && <p className="m-0 bg-amber-50 px-4 py-3 text-sm text-amber-900">{report}</p>}

      <ul className="m-0 list-none border-t border-ink p-0 md:hidden">
        {rows.map((row) => (
          <li key={row.id} className="flex items-start gap-3 border-b border-line py-3">
            <input
              type="checkbox"
              aria-label={`Chọn ${row.candidate?.fullName}`}
              checked={visible.includes(row.id)}
              onChange={(event) => toggle(row.id, event.target.checked)}
              className="mt-1 size-4"
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-2">
                <Link to={`/applications/${row.id}`} state={detailState} className="truncate font-semibold text-ink no-underline">
                  {row.candidate?.fullName}
                </Link>
                <Chip tone={stageTones[row.status]}>{stageLabels[row.status]}</Chip>
              </div>
              <p className="m-0 truncate text-xs text-muted">{row.job?.title} · {displayLabel(row.source)}</p>
              <p className="m-0 mt-1 text-xs text-muted">
                {active(row.status) && <span className={row.daysInStage > STALE_DAYS ? "font-semibold text-red-700" : ""}>{row.daysInStage} ngày ở vòng · </span>}
                {row.owner?.fullName}
                {row.avgScore !== null && row.avgScore !== undefined && ` · ★ ${row.avgScore.toLocaleString("vi-VN")}`}
              </p>
            </div>
          </li>
        ))}
      </ul>

      <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-[60rem] border-collapse text-sm">
          <thead>
            <tr className="border-b border-ink text-left font-mono text-[11px] uppercase tracking-[0.1em] text-muted">
              <th scope="col" className="w-10 px-3 py-2.5">
                <input
                  type="checkbox"
                  aria-label="Chọn tất cả trên trang"
                  checked={allChecked}
                  onChange={(event) => setSelected(event.target.checked ? rows.map((row) => row.id) : [])}
                  className="size-4"
                />
              </th>
              {["Ứng viên", "Vị trí", "Giai đoạn", "Ở vòng", "Nguồn", "Điểm", "Phụ trách", "Cập nhật"].map((label) => (
                <th key={label} scope="col" className="whitespace-nowrap px-3 py-2.5 font-normal">{label}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr
                key={row.id}
                className="cursor-pointer border-b border-line hover:bg-canvas"
                onClick={(event) => {
                  if ((event.target as HTMLElement).closest("a,input,button,label")) return;
                  navigate(`/applications/${row.id}`, { state: detailState });
                }}
              >
                <td className="px-3 py-2.5">
                  <input
                    type="checkbox"
                    aria-label={`Chọn ${row.candidate?.fullName}`}
                    checked={visible.includes(row.id)}
                    onChange={(event) => toggle(row.id, event.target.checked)}
                    className="size-4"
                  />
                </td>
                <td className="px-3 py-2.5">
                  <div className="flex min-w-48 items-center gap-3">
                    <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center bg-slate-100 font-mono text-[11px] font-bold text-ink">
                      {initials(row.candidate?.fullName)}
                    </span>
                    <span className="min-w-0">
                      <Link to={`/applications/${row.id}`} state={detailState} className="block truncate font-semibold text-ink no-underline hover:underline">
                        {row.candidate?.fullName}
                      </Link>
                      <span className="block truncate text-xs text-muted">{row.candidate?.normalizedEmail}</span>
                    </span>
                  </div>
                </td>
                <td className="px-3 py-2.5">{row.job?.title}</td>
                <td className="px-3 py-2.5">
                  <span className="flex flex-wrap items-center gap-1">
                    <Chip tone={stageTones[row.status]}>{stageLabels[row.status]}</Chip>
                    {row.pendingProposal && <span className="text-xs text-violet-800" title="Đề xuất đang chờ duyệt">●</span>}
                  </span>
                </td>
                <td className={`whitespace-nowrap px-3 py-2.5 font-mono text-xs ${active(row.status) && row.daysInStage > STALE_DAYS ? "font-semibold text-red-700" : ""}`}>
                  {active(row.status) ? `${row.daysInStage} ngày` : "—"}
                </td>
                <td className="whitespace-nowrap px-3 py-2.5">{displayLabel(row.source)}</td>
                <td className="px-3 py-2.5 font-mono text-xs">{row.avgScore === null || row.avgScore === undefined ? "—" : row.avgScore.toLocaleString("vi-VN", { minimumFractionDigits: 1 })}</td>
                <td className="whitespace-nowrap px-3 py-2.5">{row.owner?.fullName}</td>
                <td className="whitespace-nowrap px-3 py-2.5 text-xs text-muted">{updated(row.updatedAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {typeof total === "number" && (
        <p className="m-0 text-sm text-muted">
          Hiển thị {start}–{start + rows.length - 1} trong {total.toLocaleString("vi-VN")}
        </p>
      )}

      {pending && (
        <ConfirmActionDialog
          open
          title={pending.kind === "reject" ? "Từ chối các hồ sơ đã chọn?" : pending.kind === "owner" ? "Chuyển người phụ trách?" : `Chuyển sang ${stageLabels[pending.to]}?`}
          confirmLabel="Xác nhận"
          danger={pending.kind === "reject"}
          busy={action.busy}
          autoFocusCancel
          onClose={() => {
            if (!action.busy) setPending(null);
          }}
          onConfirm={() => void runBulk(pending)}
        >
          Áp dụng cho {chosen.filter(editable).length} hồ sơ bạn có quyền cập nhật
          {pending.kind === "owner" && ` sang ${owners.find(([id]) => id === pending.to)?.[1] ?? ""}`}. Mỗi hồ sơ được kiểm tra lại quy tắc chuyển vòng riêng.
        </ConfirmActionDialog>
      )}
    </div>
  );
}

function BulkButton({ children, onClick, danger = false }: { children: React.ReactNode; onClick: () => void; danger?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`min-h-8 border border-solid bg-transparent px-3 text-sm font-semibold text-white hover:bg-white/10 ${danger ? "border-red-300 text-red-200" : "border-white/40"}`}
    >
      {children}
    </button>
  );
}
