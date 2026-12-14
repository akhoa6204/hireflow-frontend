import { useState } from "react";
import { Link } from "react-router-dom";
import { ConfirmActionDialog } from "../../components/ui/ConfirmActionDialog";
import { WorkspaceIcon } from "../../components/layout/WorkspaceIcon";
import { Data, Pagination } from "../../components/ui";
import {
  Chip,
  EmptyRow,
  Eyebrow,
  FilterSelect,
  HiredBar,
  KpiStrip,
  PipelineBar,
  SearchBox,
  Segmented,
  StatusTabs,
  type Kpi,
  type Tone,
} from "../../components/erp";
import { useAction } from "../../hooks/useRequests";
import { downloadCsv } from "../../lib/csv";
import { list } from "../../lib/format";
import { roleLabels } from "../../lib/labels";
import { api } from "../../services/http";
import type { Row } from "../../services/types";
import { useJobList, type JobStatus, type JobSummary } from "./useJobList";

const DAY = 24 * 60 * 60 * 1000;
const statusText: Record<JobStatus, [string, Tone]> = {
  OPEN: ["Đang tuyển", "green"],
  ON_HOLD: ["Tạm dừng", "gray"],
  CLOSED: ["Đã đóng", "gray"],
  DRAFT: ["Bản nháp", "violet"],
};
const deadlineOptions: [string, string][] = [
  ["soon", "Trong 30 ngày"],
  ["overdue", "Đã quá hạn"],
  ["none", "Không có hạn"],
];

export function Jobs() {
  const model = useJobList();
  const { user, recruiter, filters, set } = model;
  const canManage = user.role === "HR_LEAD" || user.role === "ADMIN";
  const [pendingDelete, setPendingDelete] = useState<Row | null>(null);
  const deletion = useAction();
  const exporting = useAction();

  async function deleteDraft() {
    if (!pendingDelete || deletion.busy) return;
    const result = await deletion.run(() => api<{ ok: boolean }>(`/jobs/${pendingDelete.id}`, "DELETE"));
    if (result?.ok) setPendingDelete(null);
  }

  async function exportCsv() {
    const rows = await model.exportRows();
    downloadCsv(
      `vi-tri-tuyen-dung-${new Date().toISOString().slice(0, 10)}.csv`,
      ["Mã", "Vị trí", "Nhóm", "Phụ trách", "Sàng lọc", "Phỏng vấn", "Đánh giá", "Đề nghị", "Đã tuyển", "Chỉ tiêu", "Hạn tuyển", "Trạng thái"],
      rows.map((row: Row) => [
        row.code,
        row.title,
        groupName(row),
        row.owner?.fullName,
        row.stats?.stages?.SCREENING ?? 0,
        row.stats?.stages?.INTERVIEW ?? 0,
        row.stats?.stages?.EVALUATION ?? 0,
        row.stats?.stages?.OFFER ?? 0,
        row.stats?.hired ?? 0,
        quotaOf(row, user.role === "ADMIN"),
        row.deadline ? new Date(row.deadline).toLocaleDateString("vi-VN") : "",
        statusText[row.status as JobStatus]?.[0] ?? row.status,
      ]),
    );
  }

  return (
    <div className="grid gap-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Eyebrow>Tuyển dụng · {roleLabels[user.role]}</Eyebrow>
          <h1 className="m-0 mt-1 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            {recruiter ? "Vị trí được giao" : "Vị trí tuyển dụng"}
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={exporting.busy}
            onClick={() => void exporting.run(exportCsv)}
            className="inline-flex min-h-10 items-center gap-2 border border-solid border-line bg-white px-4 text-sm font-semibold text-ink hover:bg-canvas focus-visible:outline-2 focus-visible:outline-accent disabled:opacity-60"
          >
            Xuất CSV
          </button>
          {canManage && (
            <Link
              to="/jobs/new"
              className="inline-flex min-h-10 items-center gap-2 bg-accent px-4 text-sm font-semibold text-white no-underline hover:bg-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <WorkspaceIcon name="add" /> Tạo vị trí
            </Link>
          )}
        </div>
      </header>

      <Data q={model.summary}>
        {(summary: JobSummary | undefined) => summary?.statuses ? <KpiStrip items={kpis(summary, user.role)} /> : null}
      </Data>

      <div className="grid gap-4">
        <StatusTabs<JobStatus>
          label="Trạng thái vị trí"
          value={filters.status}
          onChange={set.status}
          tabs={(Object.keys(statusText) as JobStatus[])
            .filter((status) => !recruiter || status !== "DRAFT")
            .map((status) => [status, statusText[status][0], model.summary.data?.statuses?.[status] ?? 0])}
        />
        <div className="flex flex-wrap items-center gap-2">
          <SearchBox label="Mã hoặc tên vị trí" value={filters.search} onChange={set.search} />
          {user.role === "ADMIN" && (
            <FilterSelect
              label="Nhóm"
              value={filters.groupId}
              onChange={set.groupId}
              options={list(model.groups.data).map((group: Row) => [group.id, group.name])}
            />
          )}
          {user.role === "ADMIN" && (
            <FilterSelect
              label="Phụ trách"
              value={filters.ownerId}
              onChange={set.ownerId}
              options={list(model.owners.data)
                .filter((person: Row) => person.role !== "RECRUITER")
                .map((person: Row) => [person.id, person.fullName])}
            />
          )}
          <FilterSelect label="Hạn tuyển" value={filters.deadline} onChange={set.deadline} options={deadlineOptions} />
          {recruiter && (
            <Segmented
              label="Phạm vi"
              value={filters.mine ? "mine" : "group"}
              onChange={(value) => set.mine(value === "mine")}
              options={[["mine", "Được giao cho tôi"], ["group", "Cả nhóm"]]}
            />
          )}
        </div>

        <Data q={model.result}>
          {(value) => (
            <JobRows
              rows={list(value?.data)}
              admin={user.role === "ADMIN"}
              lead={user.role === "HR_LEAD"}
              actorId={user.id}
              onDelete={setPendingDelete}
              busy={deletion.busy}
            />
          )}
        </Data>
        {model.pages > 1 && <Pagination page={model.page} pages={model.pages} total={model.total} onChange={model.setPage} />}
        {user.role === "HR_LEAD" && (
          <p className="m-0 bg-sky-50 px-4 py-3 text-sm text-sky-900">
            Trưởng nhóm giao vị trí cho chuyên viên trong nhóm. Mở một vị trí để xem và giao lại người phụ trách.
          </p>
        )}
      </div>

      {pendingDelete && (
        <ConfirmActionDialog
          open
          title="Xóa vị trí bản nháp?"
          confirmLabel="Xóa bản nháp"
          danger
          busy={deletion.busy}
          autoFocusCancel
          onClose={() => {
            if (!deletion.busy) setPendingDelete(null);
          }}
          onConfirm={() => void deleteDraft()}
        >
          Vị trí <strong>{pendingDelete.title} · {pendingDelete.code}</strong> và các phân bổ nhóm của bản nháp sẽ bị xóa.
        </ConfirmActionDialog>
      )}
    </div>
  );
}

function kpis(summary: JobSummary, role: string): Kpi[] {
  const share = summary.quota ? Math.round((summary.hired / summary.quota) * 100) : 0;
  return [
    {
      label: role === "RECRUITER" ? "Vị trí đang tuyển" : "Vị trí đang tuyển",
      value: summary.openJobs,
      note: `${summary.statuses.ON_HOLD ?? 0} tạm dừng · ${summary.statuses.DRAFT ?? 0} bản nháp`,
    },
    { label: "Chỉ tiêu", value: summary.quota, note: `${summary.hired} đã tuyển · ${share}%`, tone: "good" },
    {
      label: role === "RECRUITER" ? "Hồ sơ của tôi" : "Hồ sơ trong pipeline",
      value: summary.pipeline,
      note: summary.unassigned ? `${summary.unassigned} vị trí chưa giao người` : summary.openJobs ? `Trung bình ${Math.round(summary.pipeline / summary.openJobs)} / vị trí` : undefined,
      tone: summary.unassigned ? "warn" : "muted",
    },
    { label: "Sắp hết hạn", value: summary.nearDeadline, note: "Trong 30 ngày tới", tone: summary.nearDeadline ? "warn" : "muted" },
  ];
}

function groupName(row: Row) {
  return list(row.groups).find((group: Row) => group.active)?.group?.name ?? "";
}

function quotaOf(row: Row, admin: boolean) {
  if (admin) return row.headcount;
  return list(row.groups).find((group: Row) => group.active)?.quota ?? row.headcount;
}

function deadlineCell(row: Row) {
  if (!row.deadline) return <span className="text-muted">—</span>;
  const left = Math.ceil((Date.parse(row.deadline) - Date.now()) / DAY);
  if (row.status === "OPEN" || row.status === "ON_HOLD") {
    if (left < 0) return <Chip tone="red">Quá hạn</Chip>;
    if (left <= 30) return <Chip tone="red">Còn {left} ngày</Chip>;
  }
  return new Date(row.deadline).toLocaleDateString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" });
}

function JobRows({
  rows,
  admin,
  lead,
  actorId,
  onDelete,
  busy,
}: {
  rows: Row[];
  admin: boolean;
  lead: boolean;
  actorId: string;
  onDelete: (row: Row) => void;
  busy: boolean;
}) {
  if (!rows.length) return <EmptyRow>Không có vị trí phù hợp bộ lọc.</EmptyRow>;
  const openedDays = (row: Row) => Math.max(0, Math.floor((Date.now() - Date.parse(row.createdAt)) / DAY));
  const assignees = (row: Row) => list(row.groups).find((group: Row) => group.active)?._count?.assignments ?? 0;
  return (
    <>
      <ul className="m-0 list-none border-t border-accent p-0 md:hidden">
        {rows.map((row) => {
          const [label, tone] = statusText[row.status as JobStatus] ?? [row.status, "gray"];
          return (
            <li key={row.id} className="border-b border-line py-3">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <Link to={`/jobs/${row.id}`} className="block truncate font-semibold text-ink no-underline">{row.title}</Link>
                  <p className="m-0 truncate font-mono text-xs text-muted">{row.code} · {groupName(row) || row.department}</p>
                </div>
                <Chip tone={tone}>{label}</Chip>
              </div>
              <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
                <PipelineBar counts={row.stats?.stages ?? {}} total={row.stats?.total} />
                <HiredBar hired={row.stats?.hired ?? 0} quota={quotaOf(row, admin)} />
              </div>
              <p className="m-0 mt-2 flex flex-wrap items-center gap-3 text-xs text-muted">
                <span>{row.owner?.fullName}</span>
                <span>Hạn: {deadlineCell(row)}</span>
              </p>
            </li>
          );
        })}
      </ul>
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-[56rem] border-collapse text-sm">
          <thead>
            <tr className="border-b border-accent text-left font-mono text-[11px] uppercase tracking-[0.1em] text-muted">
              {["Mã", "Vị trí", "Phụ trách", "Pipeline", "Đã tuyển", "Đã mở", "Hạn tuyển", "Trạng thái", ...(lead ? [""] : [])].map((label, index) => (
                <th key={index} scope="col" className="whitespace-nowrap px-3 py-2.5 font-normal">{label}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => {
              const [label, tone] = statusText[row.status as JobStatus] ?? [row.status, "gray"];
              const days = openedDays(row);
              return (
                <tr key={row.id} className="border-b border-line hover:bg-canvas">
                  <td className="whitespace-nowrap px-3 py-2.5 font-mono text-xs text-ink">{row.code}</td>
                  <td className="px-3 py-2.5">
                    <Link to={`/jobs/${row.id}`} className="font-semibold text-ink no-underline hover:underline">{row.title}</Link>
                    <span className="block text-xs text-muted">
                      {groupName(row) || row.department}
                      {lead && row.status === "OPEN" && !assignees(row) && <span className="font-semibold text-[#c2410c]"> · Chưa giao người</span>}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-3 py-2.5">{row.owner?.fullName ?? "—"}</td>
                  <td className="px-3 py-2.5"><PipelineBar counts={row.stats?.stages ?? {}} total={row.stats?.total} /></td>
                  <td className="px-3 py-2.5"><HiredBar hired={row.stats?.hired ?? 0} quota={quotaOf(row, admin)} /></td>
                  <td className={`whitespace-nowrap px-3 py-2.5 font-mono text-xs ${row.status === "OPEN" && days > 40 ? "text-red-700" : ""}`}>{days} ngày</td>
                  <td className="whitespace-nowrap px-3 py-2.5 text-xs">{deadlineCell(row)}</td>
                  <td className="px-3 py-2.5"><Chip tone={tone}>{label}</Chip></td>
                  {lead && (
                    <td className="px-3 py-2.5 text-right">
                      {row.status === "DRAFT" && row.ownerId === actorId && (
                        <button
                          type="button"
                          disabled={busy}
                          aria-label={`Xóa bản nháp ${row.code}`}
                          title="Xóa bản nháp"
                          className="inline-grid size-8 place-items-center border border-solid border-line bg-white text-slate-600 hover:border-red-200 hover:bg-red-50 hover:text-red-700 disabled:opacity-50"
                          onClick={() => onDelete(row)}
                        >
                          <WorkspaceIcon name="trash" />
                        </button>
                      )}
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}
