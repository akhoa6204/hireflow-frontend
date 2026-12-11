import { Section } from "../../components/erp";
import { useId, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Button, Data, Field } from "../../components/ui";
import { api } from "../../services/http";
import { useAction } from "../../hooks/useRequests";
import { list } from "../../lib/format";
import { HeaderAction } from "../../components/layout/HeaderAction";
import { ConfirmActionDialog } from "../../components/ui/ConfirmActionDialog";
import { GroupMembersPanel } from "./GroupMembersPanel";
import { DriveBackupStatus } from "./DriveBackupStatus";
import { LeadTransitionPanel } from "./LeadTransitionPanel";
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
  const driveAction = useAction();
  const [carryPending, setCarryPending] = useState(false);
  const [driveDraft, setDriveDraft] = useState<string>();
  const originalName = String(group?.name ?? "");
  const originalDescription = String(group?.description ?? "");
  const name = draft.name ?? originalName;
  const description = draft.description ?? originalDescription;
  const folderId = typeof group?.driveBackupFolderId === "string" ? group.driveBackupFolderId : null;
  const dirty =
    name !== originalName ||
    description !== originalDescription ||
    memberIds.length > 0 ||
    removeMemberIds.length > 0;
  const canEdit = canManage && (creating || Boolean(group));
  const leave = () => navigate("/groups");
  return (
    <div className="grid gap-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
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
        <Section title="Thông tin nhóm">
      <div className="pt-4">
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
          </div>
    </Section>
      )}

      {!creating && canManage && group && (
        <Section title="Sao lưu CV trên Google Drive">
      <div className="pt-4">
          <form className="flex flex-wrap items-end gap-3" onSubmit={async (event) => {
            event.preventDefault();
            const url = (driveDraft ?? (folderId ? `https://drive.google.com/drive/folders/${folderId}` : "")).trim();
            if (await driveAction.run(() => api(`/google/groups/${group.id}/drive-backup-folder`, "PATCH", { url, carryPending }))) {
              setDriveDraft(undefined);
              setCarryPending(false);
            }
          }}>
            <div className="min-w-0 flex-1">
              <Field label="Đường dẫn thư mục Google Drive" required={false} maxLength={2048}
                value={driveDraft ?? (folderId ? `https://drive.google.com/drive/folders/${folderId}` : "")}
                onChange={setDriveDraft} disabled={driveAction.busy} />
            </div>
            <Button type="submit" disabled={driveDraft === undefined || driveAction.busy}>Cập nhật</Button>
          </form>
          {folderId && driveDraft?.trim() && (
            <label className="mt-2 flex gap-2 text-sm">
              <input type="checkbox" checked={carryPending} disabled={driveAction.busy}
                onChange={(event) => setCarryPending(event.target.checked)} />
              Sao lưu các CV còn chờ vào thư mục mới
            </label>
          )}
          <DriveBackupStatus groupId={group.id} />
          <p className="mb-0 text-sm text-muted">Tài khoản Google của trưởng nhóm cần cấp quyền ghi vào thư mục.</p>
          </div>
    </Section>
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
      {!creating && canManage && group && (
        <LeadTransitionPanel groupId={group.id} isAdmin members={list(group.users)}
          available={model.availableMembers} disabled={dirty} />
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
    </div>
  );
}
