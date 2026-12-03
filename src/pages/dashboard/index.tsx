import { displayLabel } from "../../lib/labels";
import { Link, useNavigate } from "react-router-dom";
import { BrandLogo } from "../../components/branding/BrandLogo";
import { WorkspaceIcon } from "../../components/layout/WorkspaceIcon";
import { stageLabels } from "../applications/stages";
import { useState, type ComponentProps } from "react";
import { useCurrentUser } from "../../hooks/useCurrentUser";
import { useData } from "../../hooks/useRequests";
import { fmt, list, statuses } from "../../lib/format";
import { Button, Progress, Data, Field, Head, Panel, Select, DataTable, Pagination } from "../../components/ui";
import type { Row } from "../../services/types";

const accountStatuses = [
  ["ACTIVE", "Đang hoạt động"],
  ["INVITED", "Chờ kích hoạt"],
  ["SUSPENDED", "Tạm khóa"],
  ["DEACTIVATED", "Đã vô hiệu hóa"],
] as const;

function Metrics({ values }: { values: [string, number][] }) {
  return (
    <dl className="my-5 grid grid-cols-2 gap-3 xl:grid-cols-4">
      {values.map(([label, value]) => (
        <div key={label} className="min-w-0 rounded-panel border border-line bg-surface border-t-2 border-t-accent/40 p-4 shadow-panel sm:px-5">
          <dt className="text-sm font-semibold text-muted">{label}</dt>
          <dd className="mt-2 ml-0 text-3xl font-bold tracking-tight tabular-nums text-ink">{value.toLocaleString("vi-VN")}</dd>
        </div>
      ))}
    </dl>
  );
}

function AccountDashboard() {
  const accounts = useData("/reports/accounts?summary=true");
  return <Data q={accounts}>{(data) => {
    const statuses: Row[] = list(data.statuses);
    const roles: Row[] = list(data.roles);
    return <Metrics values={[
      ["Tổng tài khoản", statuses.reduce((total, row) => total + row._count._all, 0)],
      ...accountStatuses.map(([status, label]): [string, number] => [label, statuses.find(row => row.status === status)?._count._all ?? 0]),
      ["Nhóm tuyển dụng", data.groups],
      ["Trưởng nhóm tuyển dụng", roles.find(row => row.role === "HR_LEAD")?._count._all ?? 0],
      ["Chuyên viên tuyển dụng", roles.find(row => row.role === "RECRUITER")?._count._all ?? 0],
    ]} />;
  }}</Data>;
}

function RecruitmentDashboard() {
  const user = useCurrentUser();
  const recruiter = user.role === "RECRUITER";
  const recruitment = useData("/reports/recruitment");
  const interviews = useData("/interviews");
  const assigned = useData("/jobs?assigned=true&status=OPEN&limit=1&includeTotal=true", recruiter);


  return (
    <>

      <Data q={recruitment}>{(data) => {
        const groups: Row[] = list(data.groups).filter(group => group.job.status === "OPEN");
        const pipeline: Row[] = recruiter
          ? list(data.owners).filter(row => row.ownerId === user.id)
          : list(data.pipeline);
        const quota = groups.reduce((sum, row) => sum + row.quota, 0);
        const hired = groups.reduce((sum, row) => sum + row._count.applications, 0);
        return (
          <>
            <Metrics values={recruiter ? [
              ...(typeof assigned.data?.meta?.total === "number" ? [["Việc đang mở được giao", assigned.data.meta.total] as [string, number]] : []),
              ["Hồ sơ phụ trách", pipeline.reduce((sum, row) => sum + row._count._all, 0)],
              ["Đang phỏng vấn", pipeline.find(row => row.status === "INTERVIEW")?._count._all ?? 0],
              ["Đã tuyển", pipeline.find(row => row.status === "HIRED")?._count._all ?? 0],
            ] : [
              ["Việc đang mở", groups.length],
              ["Chỉ tiêu được giao", quota],
              ["Đã tuyển", hired],
              ["Chỉ tiêu còn lại", Math.max(0, quota - hired)],
            ]} />
            <div className={recruiter ? "" : "grid gap-4 xl:grid-cols-[1.15fr_1fr]"}>
              <Panel title={recruiter ? "Tiến độ hồ sơ cá nhân" : "Tiến độ hồ sơ của nhóm"}>
                <Pipeline rows={pipeline} mine={recruiter} />
              </Panel>
              {!recruiter && <Panel title="Tiến độ việc đang mở">
                <DataTable rows={groups} columns={[
                  ["Công việc", row => row.job.title],
                  ["Đã tuyển", row => `${row._count.applications}/${row.quota}`],
                  ["Tiến độ", row => <Progress label={`Tiến độ ${row.job.title}`} value={row.quota ? Math.min(100, row._count.applications / row.quota * 100) : 0} />],
                ]} />
              </Panel>}
            </div>
          </>
        );
      }}</Data>
      <Panel title="Phỏng vấn sắp tới">
        <Data q={interviews}>{(data) => {
          const upcoming: Row[] = list(data).filter(row => row.status === "SCHEDULED" && Date.parse(row.startAt) >= Date.now() && (!recruiter || row.organizerId === user.id));
          upcoming.sort((left, right) => Date.parse(left.startAt) - Date.parse(right.startAt));
          return <DataTable rows={upcoming.slice(0, 5)} columns={[["Bắt đầu", row => fmt(row.startAt)], ["Kết thúc", row => fmt(row.endAt)], ["Hình thức", row => displayLabel(row.mode)]]} />;
        }}</Data>
      </Panel>
    </>
  );
}

function Pipeline({ rows, mine }: { rows: Row[]; mine: boolean }) {
  const total = rows.reduce((sum, row) => sum + row._count._all, 0);
  return (
    <>
      <p className="mb-4 mt-0 text-sm text-muted">{total.toLocaleString("vi-VN")} hồ sơ · Chọn giai đoạn để xem danh sách</p>
      <div className="grid gap-1">
        {statuses.map(stage => {
          const count = rows.find(row => row.status === stage)?._count._all ?? 0;
          return (
            <Link key={stage} to={`/applications?stage=${stage}${mine ? "&mine=true" : ""}`}
              className="grid grid-cols-[6rem_minmax(0,1fr)_2.5rem] items-center gap-2 rounded-lg px-2 py-2.5 text-sm text-ink no-underline hover:bg-canvas focus-visible:outline-2 focus-visible:outline-accent">
              <span className="font-medium">{stageLabels[stage]}</span>
              <span aria-hidden="true" className="h-2 overflow-hidden rounded-full bg-accent-soft">
                <span className="block h-full rounded-full bg-accent" style={{ width: `${total ? count / total * 100 : 0}%` }} />
              </span>
              <strong className="text-right tabular-nums">{count}</strong>
            </Link>
          );
        })}
      </div>
    </>
  );
}

export function Dashboard() {
  const user = useCurrentUser();
  const admin = user.role === "ADMIN";
  const primaryPath = admin ? "/users" : "/applications";
  const secondaryPath = admin ? "/groups" : "/interviews";
  return (
    <>
      <section className="relative isolate overflow-hidden rounded-2xl bg-sidebar p-5 text-white sm:p-8">
        <BrandLogo symbolOnly variant="dark" size={355} alt="" className="pointer-events-none absolute -right-24 -top-36 -z-10 opacity-15 sm:-right-12" />
        <h1 className="m-0 text-3xl font-bold leading-tight tracking-tight sm:text-4xl">Xin chào, {user.fullName}</h1>
        <p className="mb-5 mt-2 text-sm text-slate-300 sm:text-base">{admin ? "Quản lý tài khoản và nhóm tuyển dụng." : "Theo dõi hồ sơ, chỉ tiêu và lịch phỏng vấn của bạn."}</p>
        <div className="flex flex-wrap gap-2">
          <Link to={primaryPath} className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-mint px-3 text-sm font-bold text-ink no-underline hover:bg-accent-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mint">
            <WorkspaceIcon name={primaryPath} />{admin ? "Quản lý tài khoản" : "Xem ứng viên"}
          </Link>
          <Link to={secondaryPath} className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-white/30 px-3 text-sm font-semibold text-white no-underline hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mint">
            <WorkspaceIcon name={secondaryPath} />{admin ? "Quản lý nhóm" : "Lịch phỏng vấn"}
          </Link>
        </div>
      </section>
      {admin ? <AccountDashboard /> : <RecruitmentDashboard />}
    </>
  );
}

function ReportTable({ rows, ...props }: ComponentProps<typeof DataTable<Row>>) {
  const [page, setPage] = useState(1);
  const pageSize = 10;
  const pages = Math.max(1, Math.ceil(rows.length / pageSize));
  const currentPage = Math.min(page, pages);
  return (
    <>
      <DataTable {...props} rows={rows.slice((currentPage - 1) * pageSize, currentPage * pageSize)} />
      {pages > 1 && <div className="mt-4"><Pagination page={currentPage} pages={pages} onChange={setPage} /></div>}
    </>
  );
}

export function Reports() {
  const navigate = useNavigate();
  const jobs = useData("/jobs?limit=100");
  const [filters, setFilters] = useState("");
  const [filterError, setFilterError] = useState("");
  const q = useData(`/reports/recruitment?${filters}`, Boolean(filters));
  return (
    <>
      <Head title="Báo cáo" sub="Thống kê theo nhóm và người phụ trách" />
      <Panel title="Bộ lọc báo cáo">
        <form className="grid items-end gap-3 sm:grid-cols-2 lg:grid-cols-4" onSubmit={event => {
          event.preventDefault();
          const fields = new FormData(event.currentTarget);
          const query = new URLSearchParams();
          const jobId = fields.get("jobId");
          const from = fields.get("from");
          const to = fields.get("to");
          if (!jobId && !from && !to) {
            setFilterError("Chọn công việc hoặc ít nhất một mốc ngày.");
            return;
          }
          if (from && to && String(from) > String(to)) {
            setFilterError("Ngày kết thúc phải từ ngày bắt đầu trở đi.");
            return;
          }
          setFilterError("");
          if (jobId) query.set("jobId", String(jobId));
          if (from) query.set("from", new Date(`${from}T00:00:00+07:00`).toISOString());
          if (to) query.set("to", new Date(new Date(`${to}T00:00:00+07:00`).valueOf() + 86_400_000).toISOString());
          setFilters(query.toString());
        }}>
          <Select label="Công việc" name="jobId" required={false} options={list(jobs.data).map(job => [job.id, job.title])} />
          <Field label="Từ ngày" name="from" type="date" required={false} />
          <Field label="Đến ngày" name="to" type="date" required={false} />
          <div className="flex flex-wrap gap-2">
            <Button>Áp dụng bộ lọc</Button>
            <Button type="reset" variant="secondary" onClick={() => {
              setFilters("");
              setFilterError("");
            }}>Xóa bộ lọc</Button>
          </div>
        </form>
        {filterError && <p role="alert" className="text-sm text-red-700">{filterError}</p>}
        <p className="text-sm text-muted">Ngày lọc theo thời điểm tạo hồ sơ, giờ Việt Nam. Chỉ tiêu hiển thị theo trạng thái hiện tại.</p>
      </Panel>
      {filters ? <Data q={q}>
        {(v) => (
          <>
            <Panel title="Hồ sơ theo giai đoạn">
              <DataTable
                rows={list(v.pipeline)}
                columns={[
                  ["Giai đoạn", (r) => displayLabel(r.status)],
                  ["Số hồ sơ", (r) => r._count?._all],
                ]}
              />
            </Panel>
            <Panel title="Kết quả theo người phụ trách">
              <ReportTable key={filters}
                rows={[...list(v.owners)].sort((a, b) =>
                  (a.ownerName ?? "").localeCompare(b.ownerName ?? "", "vi") ||
                  a.ownerId.localeCompare(b.ownerId) || a.status.localeCompare(b.status))}
                columns={[
                  ["Người phụ trách", (r) => r.ownerName || "Chưa có tên"],
                  ["Giai đoạn", (r) => stageLabels[r.status] ?? r.status],
                  ["Số hồ sơ", (r) => r._count?._all],
                ]}
              />
            </Panel>
            <Panel title="Chỉ tiêu">
              <ReportTable key={filters}
                rows={[...list(v.groups)].sort((a, b) => a.job.title.localeCompare(b.job.title, "vi") || a.id.localeCompare(b.id))}
                onRowClick={row => navigate(`/jobs/${row.job.id}`)}
                columns={[
                  ["Vị trí tuyển dụng", (r) => <Link to={`/jobs/${r.job.id}`} className="text-accent-hover hover:underline">{r.job.title}</Link>],
                  ["Chỉ tiêu", (r) => r.quota],
                  ["Đã tuyển", (r) => r._count?.applications],
                ]}
              />
            </Panel>
            <Panel title="Nguồn tiếp nhận">
              <DataTable rows={list(v.sources)} columns={[
                ["Nguồn", row => displayLabel(row.source)], ["Đã tiếp nhận", row => row._count?._all],
              ]} />
            </Panel>
          </>
        )}
      </Data> : <p className="text-sm text-muted">Chọn và áp dụng bộ lọc để xem kết quả.</p>}
    </>
  );
}
