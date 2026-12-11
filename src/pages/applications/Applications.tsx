import { Link } from "react-router-dom";
import { Data, Pagination } from "../../components/ui";
import { WorkspaceIcon } from "../../components/layout/WorkspaceIcon";
import { Eyebrow, FilterSelect, SearchBox, Segmented, StatusTabs } from "../../components/erp";
import { useAction } from "../../hooks/useRequests";
import { downloadCsv } from "../../lib/csv";
import { list, statuses } from "../../lib/format";
import { displayLabel, roleLabels } from "../../lib/labels";
import { api } from "../../services/http";
import type { Row } from "../../services/types";
import { ApplicationTable } from "./ApplicationTable";
import { PipelineBoard } from "./PipelineBoard";
import { sourceOptions, stageLabels } from "./stages";
import { dayOptions, useApplicationList, type ApplicationSummary } from "./useApplicationList";

export function Applications() {
  const model = useApplicationList();
  const { user, lead, filters, setFilter, view } = model;
  const summary: ApplicationSummary | undefined = model.summary.data?.statuses ? model.summary.data : undefined;
  const exporting = useAction();
  const jobOptions: [string, string][] = list(model.jobs.data).map((job: Row) => [job.id, `${job.code} · ${job.title}`]);
  const ownerOptions: [string, string][] = list(model.people.data)
    .filter((person: Row) => person.role !== "ADMIN" && person.status === "ACTIVE")
    .map((person: Row) => [person.id, person.fullName]);

  async function exportCsv() {
    const query = new URLSearchParams({ limit: "100", page: "1" });
    for (const [key, value] of Object.entries(model.query)) if (value) query.set(key, value);
    const rows = list(await api(`/applications?${query}`));
    downloadCsv(
      `ung-vien-${new Date().toISOString().slice(0, 10)}.csv`,
      ["Ứng viên", "Email", "Điện thoại", "Vị trí", "Giai đoạn", "Số ngày ở vòng", "Nguồn", "Điểm", "Phụ trách", "Ngày nộp"],
      rows.map((row: Row) => [
        row.candidate?.fullName,
        row.candidate?.normalizedEmail,
        row.candidate?.phone,
        row.job?.title,
        stageLabels[row.status] ?? row.status,
        row.daysInStage,
        displayLabel(row.source),
        row.avgScore,
        row.owner?.fullName,
        new Date(row.createdAt).toLocaleDateString("vi-VN"),
      ]),
    );
  }

  return (
    <div className="grid gap-5">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Eyebrow>Tuyển dụng · {roleLabels[user.role]}</Eyebrow>
          <h1 className="m-0 mt-1 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            Ứng viên
            {view === "list" && summary && (
              <span className="ml-2 text-base font-normal text-muted">{summary.total.toLocaleString("vi-VN")} hồ sơ</span>
            )}
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Segmented
            label="Chế độ xem"
            value={view}
            onChange={(value) => setFilter("view", value === "pipeline" ? "pipeline" : "")}
            options={[["list", "Danh sách"], ["pipeline", "Pipeline"]]}
          />
          {view === "list" && (
            <button
              type="button"
              disabled={exporting.busy}
              onClick={() => void exporting.run(exportCsv)}
              className="min-h-10 border border-solid border-line bg-white px-4 text-sm font-semibold text-ink hover:bg-canvas disabled:opacity-60"
            >
              Xuất CSV
            </button>
          )}
          {user.groupId && (
            <Link
              to="/applications/new"
              state={model.detailState}
              className="inline-flex min-h-10 items-center gap-2 bg-accent px-4 text-sm font-semibold text-white no-underline hover:bg-ink"
            >
              <WorkspaceIcon name="add" /> Thêm ứng viên
            </Link>
          )}
        </div>
      </header>

      {view === "pipeline" ? (
        <PipelineBoard loading={model.jobs.isPending} jobs={list(model.jobs.data)} jobId={filters.jobId} onJob={(value) => setFilter("jobId", value)} lead={lead} />
      ) : (
        <>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Lọc nhanh">
            {lead && (
              <>
                <QuickChip active={!filters.mine && !filters.stale} onClick={() => model.setFilters({ mine: "", stale: "", ownerId: "" })}>Cả nhóm</QuickChip>
                <QuickChip active={filters.mine} onClick={() => setFilter("mine", filters.mine ? "" : "true")}>Của tôi · {summary?.mine ?? 0}</QuickChip>
              </>
            )}
            <QuickChip active={filters.stale} onClick={() => setFilter("stale", filters.stale ? "" : "true")}>
              Quá {summary?.staleDays ?? 7} ngày chưa chuyển vòng · {summary?.stale ?? 0}
            </QuickChip>
          </div>
          <StatusTabs
            label="Giai đoạn"
            value={filters.status}
            onChange={(value) => setFilter("stage", value)}
            tabs={[["", "Tất cả", summary?.total], ...statuses.map((stage): [string, string, number] => [stage, stageLabels[stage], summary?.statuses[stage] ?? 0])]}
          />
          <div className="flex flex-wrap items-center gap-2">
            <SearchBox label="Tên, email, số điện thoại" value={filters.search} onChange={(value) => setFilter("search", value, true)} />
            <FilterSelect label="Vị trí" value={filters.jobId} onChange={(value) => setFilter("jobId", value)} options={jobOptions} />
            <FilterSelect label="Nguồn" value={filters.source} onChange={(value) => setFilter("source", value)} options={sourceOptions} />
            {user.role !== "RECRUITER" && (
              <FilterSelect label="Phụ trách" value={filters.ownerId} onChange={(value) => setFilter("ownerId", value)} options={ownerOptions} />
            )}
            <FilterSelect label="Ngày nộp" value={filters.days} onChange={(value) => setFilter("days", value)} options={dayOptions} />
            <FilterSelect
              label="Sắp xếp"
              emptyLabel="Mới nộp"
              value={filters.sort}
              onChange={(value) => setFilter("sort", value)}
              options={[["updated", "Cập nhật gần đây"], ["name", "Tên A–Z"]]}
            />
          </div>
          <Data q={model.result}>
            {(value) => (
              <ApplicationTable
                rows={list(value?.data)}
                total={value?.meta?.total}
                page={model.page}
                lead={lead}
                actorId={user.id}
                owners={ownerOptions}
                detailState={model.detailState}
              />
            )}
          </Data>
          {model.pages > 1 && <Pagination page={model.page} pages={model.pages} onChange={model.setPage} />}
        </>
      )}
    </div>
  );
}

function QuickChip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className="min-h-9 border border-solid border-line bg-white px-3 text-sm font-semibold text-ink hover:bg-canvas aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-white"
    >
      {children}
    </button>
  );
}
