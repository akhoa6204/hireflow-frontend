import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { Chip, EmptyRow, Eyebrow, KpiStrip, SearchBox } from "../../components/erp";
import { Data } from "../../components/ui";
import { useData } from "../../hooks/useRequests";
import { list } from "../../lib/format";
import type { Row } from "../../services/types";

export function groupLead(group: Row) {
  return list(group.users).find((user: Row) => user.role === "HR_LEAD" && user.status === "ACTIVE");
}

export function Groups() {
  const q = useData("/groups");
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const term = search.trim().toLocaleLowerCase("vi");

  return (
    <div className="grid gap-5">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Eyebrow>Quản trị · Cơ cấu tuyển dụng</Eyebrow>
          <h1 className="m-0 mt-1 text-2xl font-bold tracking-tight text-ink sm:text-3xl">Nhóm tuyển dụng</h1>
        </div>
        <button
          type="button"
          onClick={() => navigate("/groups/new")}
          className="min-h-10 cursor-pointer border-0 bg-accent px-4 text-sm font-semibold text-white hover:bg-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          + Tạo nhóm
        </button>
      </header>
      <Data q={q}>
        {(data) => {
          const all: Row[] = list(data);
          const groups = all.filter((group) => `${group.name} ${group.description ?? ""}`.toLocaleLowerCase("vi").includes(term));
          const sum = (key: string) => all.reduce((total, group) => total + (group[key] ?? 0), 0);
          return (
            <>
              <KpiStrip
                items={[
                  { label: "Nhóm", value: all.length },
                  { label: "Thành viên đang hoạt động", value: all.reduce((total, group) => total + list(group.users).filter((user: Row) => user.status === "ACTIVE").length, 0) },
                  { label: "Vị trí đang mở", value: sum("openJobs") },
                  { label: "Hồ sơ đang xử lý", value: sum("activeApplications") },
                ]}
              />
              <SearchBox label="Tìm theo tên nhóm" value={search} onChange={setSearch} />
              {groups.length === 0 ? (
                <EmptyRow>{term ? "Không tìm thấy nhóm phù hợp." : "Chưa có nhóm tuyển dụng."}</EmptyRow>
              ) : (
                <>
                <ul className="m-0 list-none p-0 md:hidden">
                  {groups.map((group) => (
                    <li key={group.id} className="grid gap-1 border-b border-line py-3">
                      <div className="flex items-center justify-between gap-2">
                        <Link to={`/groups/${group.id}`} className="truncate font-semibold text-ink no-underline">{group.name}</Link>
                        {group.driveBackup === "ENABLED" ? <Chip tone="green">Sao lưu bật</Chip> : <Chip>Chưa sao lưu</Chip>}
                      </div>
                      <p className="m-0 text-xs text-muted">
                        {groupLead(group)?.fullName ?? "Chưa có trưởng nhóm"} · {list(group.users).length} thành viên · {group.openJobs ?? 0} vị trí mở · {group.activeApplications ?? 0} hồ sơ
                      </p>
                    </li>
                  ))}
                </ul>
                <div className="hidden overflow-x-auto md:block">
                  <table className="w-full min-w-[52rem] border-collapse text-sm">
                    <thead>
                      <tr className="border-b border-accent text-left font-mono text-[11px] uppercase tracking-[0.1em] text-muted">
                        {["Nhóm", "Trưởng nhóm", "Thành viên", "Vị trí mở", "Hồ sơ đang xử lý", "Sao lưu CV"].map((label) => (
                          <th key={label} scope="col" className="whitespace-nowrap px-3 py-2.5 font-normal">{label}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {groups.map((group) => {
                        const users = list(group.users);
                        const lead = groupLead(group);
                        return (
                          <tr key={group.id} className="border-b border-line hover:bg-canvas">
                            <td className="px-3 py-2.5">
                              <Link to={`/groups/${group.id}`} className="font-semibold text-ink no-underline hover:underline">{group.name}</Link>
                              {group.description && <span className="mt-0.5 block max-w-96 truncate text-xs text-muted" title={group.description}>{group.description}</span>}
                            </td>
                            <td className="whitespace-nowrap px-3 py-2.5">{lead?.fullName ?? <Chip tone="red">Chưa có</Chip>}</td>
                            <td className="whitespace-nowrap px-3 py-2.5 tabular-nums">
                              {users.filter((user: Row) => user.status === "ACTIVE").length}
                              <span className="text-muted"> / {users.length}</span>
                            </td>
                            <td className="px-3 py-2.5 tabular-nums">{group.openJobs ?? "—"}</td>
                            <td className="px-3 py-2.5 tabular-nums">{group.activeApplications ?? "—"}</td>
                            <td className="whitespace-nowrap px-3 py-2.5">
                              {group.driveBackup === "ENABLED" ? <Chip tone="green">Đang bật</Chip> : <Chip>Chưa bật</Chip>}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
                </>
              )}
            </>
          );
        }}
      </Data>
    </div>
  );
}
