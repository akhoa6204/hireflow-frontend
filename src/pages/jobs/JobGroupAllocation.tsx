import { useEffect, useRef, useState } from "react";
import { WorkspaceIcon } from "../../components/layout/WorkspaceIcon";
import { DataTable, Input, Panel } from "../../components/ui";
import { list } from "../../lib/format";
import type { Row } from "../../services/types";
import type { useJobDetail } from "./useJobDetail";

export type Change = {
  groupId: string;
  quota: string;
  kind: "add" | "edit" | "remove";
};

const cellButton =
  "block min-h-8 w-full appearance-none rounded border-0 bg-transparent px-2 text-left text-accent hover:bg-accent-soft focus-visible:outline-2 focus-visible:outline-accent";

export function JobGroupAllocation({
  job,
  canAllocate,
  busy,
  allocation,
  changes,
  setChanges,
}: {
  job: Row;
  canAllocate: boolean;
  busy: boolean;
  changes: Record<string, Change>;
  setChanges: React.Dispatch<React.SetStateAction<Record<string, Change>>>;
  allocation: ReturnType<typeof useJobDetail>["allocation"];
}) {
  const [active, setActive] = useState<string>();
  const table = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!active) return;

    function closeEditor(event: PointerEvent | FocusEvent) {
      const editor =
        event.target instanceof Element
          ? event.target.closest("[data-allocation-editor]")
          : null;
      if (!editor || !table.current?.contains(editor)) setActive(undefined);
    }

    document.addEventListener("pointerdown", closeEditor);
    document.addEventListener("focusin", closeEditor);
    return () => {
      document.removeEventListener("pointerdown", closeEditor);
      document.removeEventListener("focusin", closeEditor);
    };
  }, [active]);

  const groups: Row[] = list(job.groups);
  const editable = canAllocate;
  const rows: Row[] = editable && !groups.some((group) => group.active)
    ? [...groups, { id: "new-group", blank: true }]
    : groups;

  function discard(key: string) {
    setChanges((current) => {
      const next = { ...current };
      delete next[key];
      return next;
    });
  }

  function update(key: string, change: Change) {
    setChanges((current) => ({ ...current, [key]: change }));
  }

  return (
    <Panel title="Nhóm phụ trách">
      {editable && allocation.options.isError && (
        <p role="alert">Không tải được danh sách nhóm.</p>
      )}
      <div ref={table}>
        <DataTable
          rows={rows}
          columns={[
            [
              "Nhóm",
              (row) => {
                if (!row.blank) return row.group?.name ?? "Chưa có tên";
                const change = changes[row.id];
                if (active !== row.id)
                  return (
                    <button
                      type="button"
                      className={cellButton}
                      disabled={busy}
                      aria-label="Chọn nhóm"
                      onClick={() => setActive(row.id)}
                    >
                      {allocation.groups.find((group) => group.id === change?.groupId)?.name ?? "Chọn nhóm…"}
                    </button>
                  );
                return (
                  <select
                    data-allocation-editor
                    aria-label="Nhóm cần thêm"
                    disabled={busy}
                    className="w-full rounded border border-line bg-white p-2"
                    value={change?.groupId ?? ""}
                    onChange={(event) =>
                      update(row.id, {
                        kind: "add",
                        groupId: event.target.value,
                        quota: change?.quota ?? "1",
                      })
                    }
                  >
                    <option value="">Chọn nhóm…</option>
                    {allocation.groups.map((group) => (
                      <option key={group.id} value={group.id}>
                        {group.name}
                      </option>
                    ))}
                  </select>
                );
              },
            ],
            [
              "Chỉ tiêu",
              (row) => {
                const change = changes[row.id];
                const quota =
                  change?.quota ?? (row.blank ? "" : String(row.quota));
                if (
                  !editable ||
                  (!row.blank && !row.active) ||
                  change?.kind === "remove"
                )
                  return quota;
                if (active !== row.id)
                  return (
                    <button
                      type="button"
                      className={cellButton}
                      disabled={busy}
                      onClick={() => setActive(row.id)}
                      aria-label="Sửa chỉ tiêu"
                    >
                      {quota}
                    </button>
                  );
                return (
                  <Input
                    data-allocation-editor
                    aria-label="Chỉ tiêu"
                    type="number"
                    min={1}
                    step={1}
                    value={quota}
                    disabled={busy}
                    className="max-w-24"
                    onChange={(event) => {
                      const value = event.target.value;
                      if (!row.blank && value === String(row.quota))
                        discard(row.id);
                      else
                        update(row.id, {
                          kind: row.blank ? "add" : "edit",
                          groupId: row.blank
                            ? (change?.groupId ?? "")
                            : row.groupId,
                          quota: value,
                        });
                    }}
                  />
                );
              },
            ],
            [
              "Đã tuyển",
              (row) => (row.blank ? null : (row._count?.applications ?? "—")),
            ],
            [
              "Phân bổ",
              (row) =>
                row.blank
                  ? null
                  : changes[row.id]?.kind === "remove"
                    ? "Chờ gỡ"
                    : row.active
                      ? "Đang hoạt động"
                      : "Đã gỡ",
            ],
            [
              "Thao tác",
              (row) => {
                const change = changes[row.id];
                if (!editable || (row.blank ? !change : !row.active))
                  return null;
                const undo = change?.kind === "remove";
                const label = undo
                  ? "Hoàn tác gỡ nhóm"
                  : row.blank
                    ? "Hủy dòng mới"
                    : "Gỡ nhóm";
                return (
                  <button
                    type="button"
                    disabled={busy}
                    aria-label={label}
                    title={label}
                    className="inline-grid size-8 place-items-center rounded-lg border border-slate-200 bg-slate-50 text-slate-600 transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-50"
                    onClick={() => {
                      if (undo || row.blank) discard(row.id);
                      else
                        update(row.id, {
                          kind: "remove",
                          groupId: row.groupId,
                          quota: String(row.quota),
                        });
                      setActive(undefined);
                    }}
                  >
                    <WorkspaceIcon
                      name={undo ? "undo" : row.blank ? "close" : "trash"}
                    />
                  </button>
                );
              },
            ],
          ]}
        />
      </div>
    </Panel>
  );
}
