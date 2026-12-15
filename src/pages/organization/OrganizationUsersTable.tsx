import { useState } from "react";
import { Link } from "react-router-dom";
import { Chip, EmptyRow, FilterSelect, SearchBox, StatusTabs, type Tone } from "../../components/erp";
import { ConfirmActionDialog } from "../../components/ui/ConfirmActionDialog";
import { Data, Pagination } from "../../components/ui";
import { displayLabel, roleLabels } from "../../lib/labels";
import { list } from "../../lib/format";
import type { Row } from "../../services/types";
import { initials } from "../applications/candidate-format";

import type { useUsers } from "./useUsers";

export const statusTones: Record<string, Tone> = { ACTIVE: "green", INVITED: "amber", SUSPENDED: "red", DEACTIVATED: "gray" };

/** "Hôm nay 09:12", "3 ngày trước" or a date; "Chưa đăng nhập" when empty. */
export function lastLogin(value?: string | null, now = Date.now()) {
  if (!value) return "Chưa đăng nhập";
  const time = new Date(value).valueOf();
  const days = Math.floor((now - time) / 86_400_000);
  const zone = { timeZone: "Asia/Ho_Chi_Minh" } as const;
  if (days < 1) return `Hôm nay ${new Date(time).toLocaleTimeString("vi-VN", { ...zone, hour: "2-digit", minute: "2-digit" })}`;
  if (days < 30) return `${days} ngày trước`;
  return new Date(time).toLocaleDateString("vi-VN", zone);
}

export function GoogleChip({ status }: { status?: string }) {
  if (status === "CONNECTED") return <Chip tone="green">Google</Chip>;
  if (status) return <Chip tone="amber">Google: {displayLabel(status)}</Chip>;
  return <span className="text-xs text-muted">Chưa kết nối</span>;
}

export function OrganizationUsersTable({ model }: { model: ReturnType<typeof useUsers> }) {
  const [pending, setPending] = useState<Row>();
  const { u, q, a, deactivateUser, filters, setFilter } = model;
  const statuses = list(model.summary.data?.statuses);
  const count = (status?: string) =>
    statuses.filter((row: Row) => !status || row.status === status).reduce((sum: number, row: Row) => sum + row._count._all, 0);
  const tabs = ["", "ACTIVE", "INVITED", "SUSPENDED", "DEACTIVATED"] as const;

  return (
    <div className="grid gap-4">
      <StatusTabs
        label="Trạng thái tài khoản"
        value={filters.status}
        onChange={(value) => setFilter("status", value)}
        tabs={tabs.map((status) => [status, status ? displayLabel(status) : "Tất cả", model.summary.data ? count(status || undefined) : undefined])}
      />
      <div className="flex flex-wrap items-center gap-2">
        <SearchBox label="Tên hoặc email" value={filters.search} onChange={(value) => setFilter("search", value)} />
        <FilterSelect
          label="Vai trò"
          value={filters.role}
          onChange={(value) => setFilter("role", value)}
          options={Object.entries(roleLabels) as [string, string][]}
        />
        <FilterSelect label="Nhóm" value={filters.groupId} onChange={(value) => setFilter("groupId", value)} options={model.groupOptions} />
      </div>
      <Data q={q}>
        {(v) => {
          const rows: Row[] = list(v.data);
          if (!rows.length) return <EmptyRow>Không tìm thấy tài khoản phù hợp.</EmptyRow>;
          const action = (row: Row) =>
            u.role === "ADMIN" && row.id !== u.id && row.status !== "DEACTIVATED" ? (
              <button
                type="button"
                disabled={a.busy}
                onClick={() => setPending(row)}
                aria-label={`Vô hiệu hóa ${row.fullName}`}
                className="min-h-8 cursor-pointer border border-solid border-line bg-white px-2.5 text-xs font-semibold text-ink hover:border-red-700 hover:text-red-700 disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-accent"
              >
                Vô hiệu hóa
              </button>
            ) : null;
          return (
            <>
              <ul className="m-0 list-none p-0 md:hidden">
                {rows.map((row) => (
                  <li key={row.id} className="grid gap-1 border-b border-line py-3">
                    <div className="flex items-center justify-between gap-2">
                      <Link to={`/users/${row.id}`} className="truncate font-semibold text-ink no-underline">{row.fullName}</Link>
                      <Chip tone={statusTones[row.status]}>{displayLabel(row.status)}</Chip>
                    </div>
                    <p className="m-0 truncate text-xs text-muted">{row.email}</p>
                    <p className="m-0 text-xs text-muted">
                      {roleLabels[row.role as keyof typeof roleLabels]}
                      {row.group?.name ? ` · ${row.group.name}` : ""} · {lastLogin(row.lastLoginAt)}
                    </p>
                  </li>
                ))}
              </ul>
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full min-w-[60rem] border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-accent text-left font-mono text-[11px] uppercase tracking-[0.1em] text-muted">
                      {["Tài khoản", "Vai trò", "Nhóm", "Google", "Đăng nhập gần nhất", "Trạng thái", ""].map((label, index) => (
                        <th key={index} scope="col" className="whitespace-nowrap px-3 py-2.5 font-normal">{label}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((row) => (
                      <tr key={row.id} className="border-b border-line hover:bg-canvas">
                        <td className="px-3 py-2.5">
                          <div className="flex min-w-52 items-center gap-3">
                            <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center bg-slate-100 font-mono text-[11px] font-bold text-ink">{initials(row.fullName)}</span>
                            <span className="min-w-0">
                              <Link to={`/users/${row.id}`} className="block truncate font-semibold text-ink no-underline hover:underline">{row.fullName}</Link>
                              <span className="block truncate text-xs text-muted">{row.email}</span>
                            </span>
                          </div>
                        </td>
                        <td className="whitespace-nowrap px-3 py-2.5">{roleLabels[row.role as keyof typeof roleLabels]}</td>
                        <td className="px-3 py-2.5">{row.group?.name ?? <span className="text-muted">—</span>}</td>
                        <td className="whitespace-nowrap px-3 py-2.5">{row.role === "ADMIN" ? <span className="text-muted">—</span> : <GoogleChip status={row.google?.status} />}</td>
                        <td className="whitespace-nowrap px-3 py-2.5 text-xs text-muted">{lastLogin(row.lastLoginAt)}</td>
                        <td className="whitespace-nowrap px-3 py-2.5"><Chip tone={statusTones[row.status]}>{displayLabel(row.status)}</Chip></td>
                        <td className="px-3 py-2.5 text-right">{action(row)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {typeof v.meta?.total === "number" && (
                <p className="m-0 text-sm text-muted">{v.meta.total.toLocaleString("vi-VN")} tài khoản</p>
              )}
            </>
          );
        }}
      </Data>
      {model.pages > 1 && <Pagination page={model.page} pages={model.pages} total={model.total} onChange={model.setPage} />}
      <ConfirmActionDialog
        open={Boolean(pending)}
        title="Vô hiệu hóa tài khoản?"
        confirmLabel="Vô hiệu hóa"
        danger
        autoFocusCancel
        busy={a.busy}
        onClose={() => {
          if (!a.busy) setPending(undefined);
        }}
        onConfirm={async () => {
          if (!pending || a.busy) return;
          if (await deactivateUser(pending.id)) setPending(undefined);
        }}
      >
        Tài khoản của <strong>{pending?.fullName}</strong> sẽ bị vô hiệu hóa.
      </ConfirmActionDialog>
    </div>
  );
}
