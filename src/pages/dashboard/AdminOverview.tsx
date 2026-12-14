import { Link } from "react-router-dom";
import { Chip, EmptyRow, KpiStrip, Section, TaskList, type Task } from "../../components/erp";
import type { AdminSummary } from "./types";

const roleRows = [
  ["HR_LEAD", "Trưởng nhóm tuyển dụng", "Mỗi nhóm một người"],
  ["RECRUITER", "Chuyên viên tuyển dụng", ""],
  ["ADMIN", "Quản trị viên", ""],
] as const;

const integrationRows = [
  ["google", "Google Workspace", "OAuth, Gmail, Calendar, Drive, Forms"],
  ["smtp", "SMTP", "Gửi email hệ thống"],
  ["cloudinary", "Cloudinary", "Lưu ảnh logo và chữ ký email"],
] as const;

export function AdminOverview({ data }: { data: AdminSummary }) {
  const { kpis, integrations } = data;
  const ready = integrationRows.filter(([key]) => integrations[key].enabled && integrations[key].configured).length;
  const missing = integrationRows.find(([key]) => !(integrations[key].enabled && integrations[key].configured));
  return (
    <>
      <KpiStrip
        items={[
          {
            label: "Tài khoản hoạt động",
            value: kpis.activeAccounts,
            note: kpis.invitedAccounts ? `${kpis.invitedAccounts} chờ kích hoạt` : "Không có lời mời chờ",
            tone: kpis.invitedAccounts ? "warn" : "muted",
          },
          {
            label: "Nhóm tuyển dụng",
            value: kpis.groups,
            note: kpis.groupsWithoutLead ? `${kpis.groupsWithoutLead} nhóm chưa có trưởng nhóm` : "Đủ trưởng nhóm",
            tone: kpis.groupsWithoutLead ? "warn" : "muted",
          },
          { label: "Vị trí đang tuyển", value: kpis.openJobs, note: `Trên ${kpis.groups} nhóm` },
          { label: "Hồ sơ đang xử lý", value: kpis.activeApplications, note: `+${kpis.newApplications} trong 7 ngày`, tone: "good" },
          {
            label: "Tích hợp",
            value: `${ready} / ${integrationRows.length}`,
            note: missing ? `${missing[1]} chưa sẵn sàng` : "Tất cả đang hoạt động",
            tone: missing ? "warn" : "good",
          },
        ]}
      />
      <div className="grid gap-8 xl:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <Section title="Việc cần xử lý" action={{ to: "/users", label: "Tài khoản" }}>
          <TaskList tasks={adminTasks(data)} empty="Không có việc nào cần xử lý." />
        </Section>
        <Section title="Tình trạng tích hợp" action={{ to: "/system-config", label: "Cấu hình" }}>
          <ul className="m-0 list-none p-0">
            {integrationRows.map(([key, name, detail]) => {
              const state = integrations[key];
              return (
                <li key={key} className="flex items-center justify-between gap-3 border-b border-line py-3">
                  <div className="min-w-0">
                    <p className="m-0 font-semibold text-ink">{name}</p>
                    <p className="m-0 truncate text-xs text-muted">{detail}</p>
                  </div>
                  {state.enabled && state.configured ? (
                    <Chip tone="green">Hoạt động</Chip>
                  ) : state.configured ? (
                    <Chip tone="gray">Đang tắt</Chip>
                  ) : (
                    <Chip tone="amber">Chưa cấu hình</Chip>
                  )}
                </li>
              );
            })}
          </ul>
        </Section>
      </div>
      <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
        <Section title="Tài khoản theo vai trò" action={{ to: "/users", label: "Tài khoản" }}>
          <RoleBars data={data} />
        </Section>
        <Section title="Nhóm tuyển dụng" action={{ to: "/groups", label: "Tất cả nhóm" }}>
          <GroupsTable groups={data.groups} />
        </Section>
      </div>
    </>
  );
}

function adminTasks({ tasks }: AdminSummary): Task[] {
  const rows: Task[] = [];
  if (tasks.staleInvites.length)
    rows.push({
      key: "invites",
      tag: "Tài khoản",
      tone: "amber",
      title: `${tasks.staleInvites.length} tài khoản chưa kích hoạt quá 3 ngày`,
      meta: tasks.staleInvites.slice(0, 3).map((user) => user.fullName).join(", "),
      action: { to: "/users?status=INVITED", label: "Gửi lại lời mời" },
    });
  for (const group of tasks.groupsWithoutLead)
    rows.push({
      key: `lead-${group.id}`,
      tag: "Nhóm",
      tone: "red",
      title: `Nhóm ${group.name} chưa có trưởng nhóm`,
      action: { to: `/groups/${group.id}`, label: "Chỉ định" },
    });
  for (const group of tasks.leadTransitions)
    rows.push({
      key: `transition-${group.id}`,
      tag: "Bàn giao",
      tone: "violet",
      title: `Nhóm ${group.name} có đợt bàn giao trưởng nhóm đang chờ`,
      action: { to: `/groups/${group.id}`, label: "Xem" },
    });
  for (const owner of tasks.deactivatedOwners)
    rows.push({
      key: `owner-${owner.id}`,
      tag: "Bàn giao",
      tone: "red",
      title: `${owner.fullName ?? "Tài khoản"} đã vô hiệu hóa, còn ${owner.activeApplications} hồ sơ chưa bàn giao`,
      action: { to: `/users/${owner.id}`, label: "Bàn giao" },
    });
  for (const group of tasks.groupsWithoutBackup)
    rows.push({
      key: `backup-${group.id}`,
      tag: "Sao lưu",
      tone: "gray",
      title: `Nhóm ${group.name} chưa chọn thư mục Drive để sao lưu CV`,
      action: { to: `/groups/${group.id}`, label: "Nhắc trưởng nhóm" },
    });
  return rows;
}

function RoleBars({ data }: { data: AdminSummary }) {
  const counts = new Map(data.accounts.roles.map((row) => [row.role, row._count._all]));
  const max = Math.max(1, ...counts.values());
  return (
    <dl className="m-0 grid gap-3 pt-3">
      {roleRows.map(([role, label, note]) => {
        const count = counts.get(role) ?? 0;
        const hint =
          role === "RECRUITER" && data.kpis.groups ? `Trung bình ${Math.round(count / data.kpis.groups)} người / nhóm` : note;
        return (
          <div key={role} className="grid grid-cols-[minmax(0,1fr)_7rem_2rem] items-center gap-3">
            <dt className="min-w-0">
              <span className="block truncate text-sm font-semibold text-ink">{label}</span>
              {hint && <span className="block truncate text-xs text-muted">{hint}</span>}
            </dt>
            <dd className="m-0 h-1.5 bg-slate-100" aria-hidden="true">
              <span className="block h-full bg-accent" style={{ width: `${(count / max) * 100}%` }} />
            </dd>
            <dd className="m-0 text-right font-semibold tabular-nums">{count}</dd>
          </div>
        );
      })}
    </dl>
  );
}

function GroupsTable({ groups }: { groups: AdminSummary["groups"] }) {
  if (!groups.length) return <EmptyRow>Chưa có nhóm tuyển dụng.</EmptyRow>;
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[36rem] border-collapse text-sm">
        <thead>
          <tr className="border-b border-accent text-left font-mono text-[11px] uppercase tracking-[0.1em] text-muted">
            {["Nhóm", "Trưởng nhóm", "Thành viên", "Vị trí mở", "Hồ sơ", "Sao lưu Drive"].map((label) => (
              <th key={label} scope="col" className="whitespace-nowrap px-3 py-2.5 font-normal">{label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {groups.map((group) => (
            <tr key={group.id} className="border-b border-line">
              <td className="whitespace-nowrap px-3 py-2.5 font-semibold">
                <Link to={`/groups/${group.id}`} className="text-ink no-underline hover:underline">{group.name}</Link>
              </td>
              <td className="px-3 py-2.5">{group.lead ? group.lead.fullName : <Chip tone="red">Chưa có</Chip>}</td>
              <td className="px-3 py-2.5 tabular-nums">{group.members}</td>
              <td className="px-3 py-2.5 tabular-nums">{group.openJobs}</td>
              <td className="px-3 py-2.5 tabular-nums">{group.activeApplications}</td>
              <td className="px-3 py-2.5">
                {group.driveBackup ? <Chip tone="green">Đã bật</Chip> : <Chip tone="amber">Chưa chọn thư mục</Chip>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
