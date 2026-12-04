import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { DataTable, Pill } from "../../components/ui";
import { roleLabels } from "../../lib/labels";
import type { Row } from "../../services/types";

export function GroupMembersTable({
  members,
  linkToUser = false,
  empty,
  renderAction,
}: {
  members: Row[];
  linkToUser?: boolean;
  empty?: string;
  renderAction?: (user: Row) => ReactNode;
}) {
  return (
    <DataTable
      rows={members}
      empty={empty}
      columns={[
        [
          "Thành viên",
          (user) =>
            linkToUser ? (
              <Link className="text-accent-hover underline" to={`/users/${user.id}`}>
                {user.fullName}
              </Link>
            ) : user.fullName,
        ],
        ["Vai trò", (user) => roleLabels[user.role as keyof typeof roleLabels]],
        ["Trạng thái", (user) => <Pill v={user.status} />],
        ...(renderAction ? [["Thao tác", renderAction] as [string, (user: Row) => ReactNode]] : []),
      ]}
    />
  );
}
