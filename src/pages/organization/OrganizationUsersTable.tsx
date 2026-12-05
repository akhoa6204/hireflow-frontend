import { useState } from "react";
import { WorkspaceIcon } from "../../components/layout/WorkspaceIcon";
import { ConfirmActionDialog } from "../../components/ui/ConfirmActionDialog";
import type { Row } from "../../services/types";
import { roleLabels } from "../../lib/labels";
import { list } from "../../lib/format";
import { Field, Data, Panel, Pill, DataTable } from "../../components/ui";
import { Link, useNavigate } from "react-router-dom";

import type { useUsers } from "./useUsers";

export function OrganizationUsersTable({
  model,
}: {
  model: ReturnType<typeof useUsers>;
}) {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [pending, setPending] = useState<Row>();
  const { u, q, a, deactivateUser } = model;

  return (
    <Panel title="Danh sách tài khoản">
      <div className="mb-4 w-full sm:max-w-92">
        <Field
          label="Tìm theo tên hoặc email"
          type="search"
          required={false}
          value={search}
          onChange={setSearch}
        />
      </div>
      <Data q={q}>
        {(v) => (
          <DataTable
            rows={list(v).filter((user) =>
              `${user.fullName} ${user.email}`
                .toLocaleLowerCase("vi")
                .includes(search.trim().toLocaleLowerCase("vi")),
            )}
            empty={
              search.trim()
                ? "Không tìm thấy tài khoản phù hợp."
                : "Chưa có tài khoản."
            }
            onRowClick={(user) => navigate(`/users/${user.id}`)}
            columns={[
              [
                "Họ tên",
                (r) => (
                  <Link
                    className="font-semibold text-ink no-underline hover:text-accent hover:underline"
                    to={`/users/${r.id}`}
                  >
                    {r.fullName}
                  </Link>
                ),
              ],
              ["Email", (r) => r.email],
              ["Vai trò", (r) => roleLabels[r.role as keyof typeof roleLabels]],
              ["Trạng thái", (r) => <Pill v={r.status} />],
              [
                "Thao tác",
                (r) =>
                  u.role === "ADMIN" &&
                  r.id !== u.id &&
                  r.status !== "DEACTIVATED" ? (
                    <button
                      type="button"
                      disabled={a.busy}
                      onClick={() => setPending(r)}
                      title="Vô hiệu hóa tài khoản"
                      aria-label={`Vô hiệu hóa ${r.fullName}`}
                      className="inline-grid size-8 cursor-pointer place-items-center rounded-md border-0 bg-transparent text-muted hover:bg-red-50 hover:text-red-700 focus-visible:outline-2 focus-visible:outline-accent disabled:opacity-50"
                    >
                      <WorkspaceIcon name="close" />
                    </button>
                  ) : null,
              ],
            ]}
          />
        )}
      </Data>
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
    </Panel>
  );
}
