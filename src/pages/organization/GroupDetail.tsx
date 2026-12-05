import { useId, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Data, Field, Panel } from "../../components/ui";
import { list } from "../../lib/format";
import { HeaderAction } from "../../components/layout/HeaderAction";
import { ConfirmActionDialog } from "../../components/ui/ConfirmActionDialog";
import { GroupMembersPanel } from "./GroupMembersPanel";
import { useGroupDetail } from "./useGroupDetail";

export function GroupDetail() {
  const { id } = useParams();
  return <GroupEditor key={id} />;
}

function GroupEditor() {
  const model = useGroupDetail();
  const navigate = useNavigate();
  const groupFormId = useId();
  const [draft, setDraft] = useState<
    Partial<{ name: string; description: string }>
  >({});
  const [memberIds, setMemberIds] = useState<string[]>([]);
  const [removeMemberIds, setRemoveMemberIds] = useState<string[]>([]);
  const [confirmExit, setConfirmExit] = useState(false);
  const { creating, canManage, query, action } = model;
  const group = query.data;
  const originalName = String(group?.name ?? "");
  const originalDescription = String(group?.description ?? "");
  const name = draft.name ?? originalName;
  const description = draft.description ?? originalDescription;
  const dirty =
    name !== originalName ||
    description !== originalDescription ||
    memberIds.length > 0 ||
    removeMemberIds.length > 0;
  const canEdit = canManage && (creating || Boolean(group));
  const leave = () => navigate("/groups");
  return (
    <>
      <header className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <h1 className="m-0 text-3xl font-bold tracking-tight">
            {creating ? "Nhóm tuyển dụng mới" : originalName || "Chi tiết nhóm"}
          </h1>
          <div className="mt-2 flex flex-wrap items-center gap-1 text-sm text-muted">
            <span
              className="mr-1 min-w-0 max-w-[min(36rem,65%)] truncate"
              title={originalDescription || undefined}
            >
              {creating
                ? "Nhập thông tin nhóm"
                : originalDescription || "Chưa có mô tả"}
            </span>
            {canEdit &&
              (creating || dirty ? (
                <HeaderAction
                  icon="save"
                  label="Lưu"
                  type="submit"
                  form={groupFormId}
                  disabled={action.busy || !name.trim()}
                />
              ) : (
                <HeaderAction
                  icon="add"
                  label="Tạo mới"
                  onClick={() => navigate("/groups/new")}
                />
              ))}
            <HeaderAction
              icon="logout"
              label="Thoát"
              disabled={action.busy}
              onClick={() => (dirty ? setConfirmExit(true) : leave())}
            />
          </div>
        </div>
      </header>

      {canEdit && (
        <Panel title="Thông tin nhóm">
          <form
            id={groupFormId}
            onSubmit={async (event) => {
              event.preventDefault();
              if (!creating && !dirty) return;
              const saved = await model.saveGroup({
                name,
                description,
                memberIds,
                removeMemberIds,
              });
              if (!saved) return;
              setDraft({});
              setMemberIds([]);
              setRemoveMemberIds([]);
              if (creating) navigate(`/groups/${saved.id}`, { replace: true });
            }}
          >
            <fieldset
              className="m-0 grid min-w-0 gap-4 border-0 p-0 md:grid-cols-2"
              disabled={action.busy}
            >
              <Field
                label="Tên nhóm"
                name="name"
                maxLength={120}
                value={name}
                onChange={(value) =>
                  setDraft((previous) => ({ ...previous, name: value }))
                }
              />
              <Field
                label="Mô tả ngắn"
                name="description"
                maxLength={120}
                required={false}
                value={description}
                onChange={(value) =>
                  setDraft((previous) => ({ ...previous, description: value }))
                }
              />
            </fieldset>
          </form>
        </Panel>
      )}

      {group || (creating && canManage) ? (
        <GroupMembersPanel
          members={list(group?.users)}
          model={model}
          memberIds={memberIds}
          onChange={setMemberIds}
          removeMemberIds={removeMemberIds}
          onToggleRemove={(id) =>
            setRemoveMemberIds((previous) =>
              previous.includes(id)
                ? previous.filter((value) => value !== id)
                : [...previous, id],
            )
          }
        />
      ) : (
        !creating && <Data q={query}>{() => null}</Data>
      )}
      <ConfirmActionDialog
        open={confirmExit}
        title="Bỏ thay đổi chưa lưu?"
        confirmLabel="Bỏ thay đổi và thoát"
        danger
        autoFocusCancel
        onClose={() => setConfirmExit(false)}
        onConfirm={leave}
      >
        Các chỉnh sửa chưa lưu sẽ bị mất khi bạn quay về danh sách nhóm.
      </ConfirmActionDialog>
    </>
  );
}
