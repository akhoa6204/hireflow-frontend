import type { useJobDetail } from "./useJobDetail";
import { list } from "../../lib/format";
import {
  Input,
  Button, Panel, DataTable
} from "../../components/ui";
import { AddJobGroup } from "./AddJobGroup";
import type { Row } from "../../services/types";
import type { useAction } from "../../hooks/useRequests";

export function JobGroupAllocation({ job: j, canAllocate: allocate, id, action: a, editingGroupId, setEditingGroupId, saveQuota, removeGroup, allocation }: {
  job: Row;
  canAllocate: boolean;
  id?: string;
  allocation: ReturnType<typeof useJobDetail>["allocation"];
  action: ReturnType<typeof useAction>;
  editingGroupId: string | null;
  setEditingGroupId: (id: string | null) => void;
  saveQuota: (event: React.FormEvent<HTMLFormElement>, group: Row) => void;
  removeGroup: (groupId: string) => void;
}) {
  return (
    <Panel title="Phân bổ nhóm">
      <p className="text-sm text-muted">
        Chuyên viên tuyển dụng đang hoạt động trong nhóm được phân bổ
        sẽ tự động thấy vị trí và có thể tiếp nhận hồ sơ.
      </p>
      <DataTable
        rows={list(j.groups)}
        columns={[
          ["Nhóm", (r) => r.group?.name ?? "Chưa có tên"],
          [
            "Chỉ tiêu",
            (r) => {
              if (!allocate || !r.active) return r.quota;
              const groupName = r.group?.name ?? "nhóm";
              if (editingGroupId !== r.groupId) {
                return (
                  <button
                    type="button"
                    disabled={a.busy}
                    onClick={() => setEditingGroupId(r.groupId)}
                    aria-label={`Sửa chỉ tiêu của ${groupName}, hiện tại ${r.quota}`}
                    className="cursor-pointer rounded border-0 bg-transparent px-2 py-1 text-accent underline decoration-dotted underline-offset-4 hover:bg-accent-soft focus-visible:outline-2 focus-visible:outline-accent"
                  >
                    {r.quota}
                  </button>
                );
              }
              return (
                <form
                  className="flex flex-wrap items-center gap-2"
                  onSubmit={(event) => saveQuota(event, r)}
                  onKeyDown={(event) => {
                    if (event.key === "Escape" && !a.busy)
                      setEditingGroupId(null);
                  }}
                >
                  <Input
                    aria-label={`Chỉ tiêu của ${groupName}`}
                    name="quota"
                    type="number"
                    min={1}
                    step={1}
                    defaultValue={r.quota}
                    autoFocus
                    onFocus={(event) => event.currentTarget.select()}
                    required
                    disabled={a.busy}
                    className="w-20"
                  />
                  <Button disabled={a.busy}>Lưu</Button>
                  <Button
                    type="button"
                    variant="secondary"
                    disabled={a.busy}
                    onClick={() => setEditingGroupId(null)}
                  >
                    Hủy
                  </Button>
                </form>
              );
            },
          ],
          ["Đã tuyển", (r) => r._count?.applications ?? "—"],
          ["Phân bổ", (r) => (r.active ? "Đang hoạt động" : "Đã gỡ")],
          [
            "Thao tác",
            (r) =>
              allocate && r.active ? (
                <Button
                  variant="danger"
                  type="button"
                  disabled={a.busy}
                  onClick={() => removeGroup(r.groupId)}
                >
                  Gỡ nhóm
                </Button>
              ) : null,
          ],
        ]}
      />
      {allocate && id && (
        <AddJobGroup key={id} model={allocation} busy={a.busy} />
      )}
    </Panel>
  );
}
