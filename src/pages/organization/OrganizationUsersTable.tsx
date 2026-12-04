import { roleLabels } from "../../lib/labels";
import { list } from "../../lib/format";
import {
  Button,
  Data, Panel,
  Pill, DataTable
} from "../../components/ui";
import { Link } from "react-router-dom";

import type { useUsers } from "./useUsers";

export function OrganizationUsersTable({ model }: { model: ReturnType<typeof useUsers> }) {
  const {
    u,
    q,
    a,
    deactivateUser,
  } = model;

  return (
    <Panel title="Danh sách">
      <Data q={q}>
        {(v) => (
          <DataTable
            rows={list(v)}
            columns={[
              [
                "Họ tên",
                (r) => (
                  <Link
                    className="text-accent-hover underline"
                    to={`/users/${r.id}`}
                  >
                    {r.fullName}
                  </Link>
                ),
              ],
              ["Email", (r) => r.email],
              [
                "Vai trò",
                (r) => roleLabels[r.role as keyof typeof roleLabels],
              ],
              ["Trạng thái", (r) => <Pill v={r.status} />],
              [
                "Thao tác",
                (r) =>
                  u.role === "ADMIN" &&
                    r.id !== u.id &&
                    r.status !== "DEACTIVATED" ? (
                    <Button
                      variant="danger"
                      disabled={a.busy}
                      onClick={() => deactivateUser(r.id)}
                    >
                      Deactivate
                    </Button>
                  ) : null,
              ],
            ]}
          />
        )}
      </Data>
    </Panel>
  );
}
