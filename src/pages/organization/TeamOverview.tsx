import { Link } from "react-router-dom";
import { Chip, EmptyRow, KpiStrip, Section } from "../../components/erp";
import { useData } from "../../hooks/useRequests";
import { list } from "../../lib/format";
import { roleLabels } from "../../lib/labels";
import type { Row } from "../../services/types";
import { GoogleChip, lastLogin } from "./OrganizationUsersTable";

/** Group-wide figures for the team page. */
export function TeamKpis() {
  const groups = useData("/groups");
  const group: Row | undefined = list(groups.data)[0];
  const users = list(group?.users);
  const active = users.filter((user: Row) => user.status === "ACTIVE").length;
  return (
    <KpiStrip
      items={[
        { label: "Thành viên", value: group ? active : null, note: group ? `${users.length - active} chưa hoạt động` : undefined },
        { label: "Vị trí đang mở", value: group?.openJobs ?? null },
        { label: "Hồ sơ đang xử lý", value: group?.activeApplications ?? null },
        { label: "Sao lưu CV", value: group ? (group.driveBackup === "ENABLED" ? "Đang bật" : "Chưa bật") : null, tone: group?.driveBackup === "ENABLED" ? "good" : "warn" },
      ]}
    />
  );
}

/** Lead-only view of who carries how much work. */
export function TeamWorkload() {
  const q = useData("/users?includeStats=true&status=ACTIVE&limit=100");
  const rows: Row[] = list(q.data).filter((user: Row) => user.role !== "ADMIN");
  const top = Math.max(1, ...rows.map((row) => row.activeApplications ?? 0));
  return (
    <Section title="Khối lượng công việc">
      {q.isLoading ? (
        <EmptyRow>Đang tải…</EmptyRow>
      ) : rows.length === 0 ? (
        <EmptyRow>Nhóm chưa có thành viên đang hoạt động.</EmptyRow>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[44rem] border-collapse text-sm">
            <thead>
              <tr className="border-b border-line text-left font-mono text-[11px] uppercase tracking-[0.1em] text-muted">
                {["Thành viên", "Vai trò", "Hồ sơ đang xử lý", "Vị trí được giao", "Google", "Đăng nhập gần nhất"].map((label) => (
                  <th key={label} scope="col" className="whitespace-nowrap px-3 py-2.5 font-normal">{label}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[...rows]
                .sort((a, b) => (b.activeApplications ?? 0) - (a.activeApplications ?? 0))
                .map((row) => (
                  <tr key={row.id} className="border-b border-line">
                    <td className="px-3 py-2.5">
                      <Link to={`/users/${row.id}`} className="font-semibold text-ink no-underline hover:underline">{row.fullName}</Link>
                    </td>
                    <td className="whitespace-nowrap px-3 py-2.5">{roleLabels[row.role as keyof typeof roleLabels]}</td>
                    <td className="px-3 py-2.5">
                      <span className="flex items-center gap-2">
                        <span className="h-1.5 w-20 bg-slate-100" aria-hidden="true">
                          <span className="block h-full bg-accent" style={{ width: `${((row.activeApplications ?? 0) / top) * 100}%` }} />
                        </span>
                        <span className="font-mono text-xs tabular-nums">{row.activeApplications ?? 0}</span>
                      </span>
                    </td>
                    <td className="px-3 py-2.5 tabular-nums">
                      {row.openAssignments ? row.openAssignments : <Chip tone="amber">Chưa giao</Chip>}
                    </td>
                    <td className="whitespace-nowrap px-3 py-2.5"><GoogleChip status={row.google?.status} /></td>
                    <td className="whitespace-nowrap px-3 py-2.5 text-xs text-muted">{lastLogin(row.lastLoginAt)}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      )}
    </Section>
  );
}
