import { useNavigate } from "react-router-dom";
import { Eyebrow, KpiStrip } from "../../components/erp";
import { list } from "../../lib/format";
import type { Row } from "../../services/types";
import { OrganizationUsersTable } from "./OrganizationUsersTable";
import { TeamMembers } from "./TeamMembers";
import { TeamFormsPanel } from "./TeamFormsPanel";
import { useUsers } from "./useUsers";

export function Users() {
  const model = useUsers();
  const navigate = useNavigate();
  if (!model.isAdmin) {
    const groupId = model.u.groupId ?? "";
    return (
      <div className="grid gap-6">
        <TeamMembers key={groupId} groupId={groupId} />
        {model.u.role === "HR_LEAD" && groupId && <TeamFormsPanel model={model} />}
      </div>
    );
  }
  const summary = model.summary.data;
  const byStatus = (status: string) => list(summary?.statuses).find((row: Row) => row.status === status)?._count._all ?? 0;
  const total = list(summary?.statuses).reduce((sum: number, row: Row) => sum + row._count._all, 0);
  return (
    <div className="grid gap-5">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Eyebrow>Quản trị · Tài khoản</Eyebrow>
          <h1 className="m-0 mt-1 text-2xl font-bold tracking-tight text-ink sm:text-3xl">Tài khoản</h1>
        </div>
        <button
          type="button"
          onClick={() => navigate("/users/new")}
          className="min-h-10 cursor-pointer border-0 bg-accent px-4 text-sm font-semibold text-white hover:bg-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          + Mời tài khoản
        </button>
      </header>
      <KpiStrip
        items={[
          { label: "Tổng tài khoản", value: summary ? total : null },
          { label: "Đang hoạt động", value: summary ? byStatus("ACTIVE") : null, tone: "good" },
          { label: "Chờ kích hoạt", value: summary ? byStatus("INVITED") : null, note: "Đã gửi thư mời", tone: byStatus("INVITED") ? "warn" : "muted" },
          { label: "Nhóm tuyển dụng", value: summary?.groups ?? null },
        ]}
      />
      <OrganizationUsersTable model={model} />
    </div>
  );
}
