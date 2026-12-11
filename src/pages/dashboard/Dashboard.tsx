import { Data } from "../../components/ui";
import { Eyebrow, Segmented } from "../../components/erp";
import { roleLabels } from "../../lib/labels";
import { AdminOverview } from "./AdminOverview";
import { RecruitmentOverview } from "./RecruitmentOverview";
import type { DashboardSummary, Period } from "./types";
import { useDashboard } from "./useDashboard";

const periods: [Period, string][] = [
  ["week", "Tuần này"],
  ["month", "Tháng"],
  ["quarter", "Quý"],
];

export function Dashboard() {
  const { user, period, setPeriod, summary } = useDashboard();
  const admin = user.role === "ADMIN";
  return (
    <div className="grid gap-6">
      <Data q={summary}>
        {(data: DashboardSummary | undefined) => !data?.role ? (
          <p className="m-0 text-sm text-muted">Chưa tải được dữ liệu tổng quan.</p>
        ) : (
          <>
            <header className="flex flex-wrap items-end justify-between gap-4">
              <div className="min-w-0">
                <Eyebrow>Tổng quan · {roleLabels[user.role]}</Eyebrow>
                <h1 className="m-0 mt-1 text-2xl font-bold leading-tight tracking-tight text-ink sm:text-3xl">
                  {headline(data, user.fullName)}
                </h1>
              </div>
              {!admin && (
                <Segmented
                  label="Khoảng thời gian"
                  value={period}
                  options={user.role === "RECRUITER" ? periods.slice(0, 2) : periods}
                  onChange={setPeriod}
                />
              )}
            </header>
            {data.role === "ADMIN" ? <AdminOverview data={data} /> : <RecruitmentOverview data={data} />}
          </>
        )}
      </Data>
    </div>
  );
}

function headline(data: DashboardSummary, fullName: string) {
  if (data.role === "ADMIN") {
    const open =
      data.tasks.staleInvites.length +
      data.tasks.groupsWithoutLead.length +
      data.tasks.groupsWithoutBackup.length +
      data.tasks.leadTransitions.length +
      data.tasks.deactivatedOwners.length;
    return open ? `Có ${open} việc cần quản trị viên xử lý.` : "Hệ thống đang ổn, chưa có việc cần xử lý.";
  }
  const tasks = data.tasks;
  const open =
    (tasks.screeningNew ? 1 : 0) +
    tasks.missingFeedback.count +
    tasks.pendingProposals.count +
    tasks.unconfirmedInterviews.count +
    (tasks.pendingIntakes ? 1 : 0);
  const name = fullName;
  if (!open) return `Chào ${name}, hôm nay chưa có việc cần xử lý.`;
  return data.role === "RECRUITER"
    ? `Chào ${name}, hôm nay có ${open} việc của bạn.`
    : `Chào ${name}, hôm nay có ${open} việc cần xử lý.`;
}
