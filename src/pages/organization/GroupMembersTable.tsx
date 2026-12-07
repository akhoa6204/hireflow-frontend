import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { WorkspaceIcon } from "../../components/layout/WorkspaceIcon";
import { DataTable, Pill, Select } from "../../components/ui";
import { roleLabels } from "../../lib/labels";
import type { Row } from "../../services/types";

type MemberRow =
  | { id: string; kind: "saved" | "pending"; user: Row }
  | { id: string; kind: "blank" };

export function GroupMembersTable({
  members,
  available,
  memberIds,
  onChange,
  editable,
  busy,
  removeMemberIds,
  onToggleRemove,
  canRemoveMember,
  showEmail = false,
  linkMembers = true,
  empty = "Nhóm chưa có thành viên.",
}: {
  members: Row[];
  available: Row[];
  memberIds: string[];
  onChange: (ids: string[]) => void;
  editable: boolean;
  busy: boolean;
  removeMemberIds: string[];
  onToggleRemove: (id: string) => void;
  canRemoveMember: (user: Row) => boolean;
  showEmail?: boolean;
  linkMembers?: boolean;
  empty?: string;
}) {
  const navigate = useNavigate();
  const [activeRow, setActiveRow] = useState<string>();
  const usersById = new Map(available.map((user) => [user.id, user]));
  const used = new Set([...members.map((user) => user.id), ...memberIds]);
  const options = available
    .filter((user) => !used.has(user.id))
    .map((user): [string, string] => [user.id, user.fullName]);
  const rows: MemberRow[] = [
    ...members.map((user): MemberRow => ({ id: user.id, kind: "saved", user })),
    ...memberIds
      .filter((id) => !members.some((user) => user.id === id))
      .map(
        (id): MemberRow => ({
          id,
          kind: "pending",
          user: usersById.get(id) ?? {
            id,
            fullName: "Tài khoản không còn khả dụng",
          },
        }),
      ),
    ...(editable && options.length > 0
      ? [
          { id: "blank-1", kind: "blank" } as const,
          { id: "blank-2", kind: "blank" } as const,
        ]
      : []),
  ];

  return (
    <DataTable<MemberRow>
      rows={rows}
      empty={empty}
      onRowClick={(row) => {
        if (row.kind === "saved" && linkMembers) navigate(`/users/${row.id}`);
        if (row.kind === "blank" && !busy) setActiveRow(row.id);
      }}
      columns={[
        [
          "Thành viên",
          (row) => {
            if (row.kind === "saved")
              return !linkMembers ? <strong>{row.user.fullName}</strong> : (
                <Link
                  className="font-semibold text-ink no-underline hover:text-accent hover:underline"
                  to={`/users/${row.id}`}
                >
                  {row.user.fullName}
                </Link>
              );
            if (row.kind === "pending")
              return <strong>{row.user.fullName}</strong>;
            if (activeRow === row.id)
              return (
                <Select
                  label={<span className="sr-only">Chọn thành viên</span>}
                  options={options}
                  required={false}
                  autoFocus
                  disabled={busy}
                  value=""
                  onBlur={() => setActiveRow(undefined)}
                  onChange={(id) => {
                    if (id) onChange([...memberIds, id]);
                    setActiveRow(undefined);
                  }}
                />
              );
            return (
              <button
                type="button"
                className="block w-full cursor-pointer rounded border-0 bg-transparent py-1 text-left text-transparent hover:text-muted focus-visible:text-muted"
                disabled={busy}
                onClick={() => setActiveRow(row.id)}
              >
                Chọn thành viên
              </button>
            );
          },
        ],
        ...(showEmail
          ? [["Email", (row: MemberRow) => row.kind !== "blank" && row.user.email] as [string, (row: MemberRow) => React.ReactNode]]
          : []),
        [
          "Vai trò",
          (row) =>
            row.kind !== "blank" &&
            roleLabels[row.user.role as keyof typeof roleLabels],
        ],
        [
          "Trạng thái",
          (row) =>
            row.kind === "pending"
              ? "Chưa lưu"
              : row.kind === "saved" &&
                (removeMemberIds.includes(row.id) ? (
                  "Sẽ gỡ khi lưu"
                ) : (
                  <Pill v={row.user.status} />
                )),
        ],
        ...(editable
          ? [
              [
                "Thao tác",
                (row: MemberRow) =>
                  row.kind !== "blank" &&
                  (row.kind === "pending" || canRemoveMember(row.user)) && (
                    <button
                      type="button"
                      title={
                        removeMemberIds.includes(row.id)
                          ? "Hoàn tác gỡ"
                          : "Gỡ khỏi nhóm"
                      }
                      aria-label={
                        removeMemberIds.includes(row.id)
                          ? `Hoàn tác gỡ ${row.user.fullName}`
                          : `Gỡ ${row.user.fullName} khỏi nhóm`
                      }
                      className="inline-grid size-8 cursor-pointer place-items-center rounded-md border-0 bg-transparent text-muted hover:bg-red-50 hover:text-red-700 focus-visible:outline-2 focus-visible:outline-accent disabled:opacity-50"
                      disabled={busy}
                      onClick={() =>
                        row.kind === "saved"
                          ? onToggleRemove(row.id)
                          : onChange(memberIds.filter((id) => id !== row.id))
                      }
                    >
                      <WorkspaceIcon
                        name={
                          removeMemberIds.includes(row.id) ? "undo" : "close"
                        }
                      />
                    </button>
                  ),
              ] as [string, (row: MemberRow) => React.ReactNode],
            ]
          : []),
      ]}
    />
  );
}
