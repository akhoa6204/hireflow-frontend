import { useState } from "react";
import { Button, Data, Field } from "../../components/ui";
import { Eyebrow, Section } from "../../components/erp";
import { TeamKpis, TeamWorkload } from "./TeamOverview";
import { ConfirmActionDialog } from "../../components/ui/ConfirmActionDialog";
import { useCurrentUser } from "../../hooks/useCurrentUser";
import { useGoogleConnection } from "../../hooks/useGoogleConnection";
import { useAction } from "../../hooks/useRequests";
import { api } from "../../services/http";
import { list } from "../../lib/format";
import { GroupMembersTable } from "./GroupMembersTable";
import { chooseDriveFolder } from "./driveFolderPicker";
import { DriveBackupStatus } from "./DriveBackupStatus";
import { LeadTransitionPanel } from "./LeadTransitionPanel";
import { useGroupDetail } from "./useGroupDetail";

export function TeamMembers({ groupId }: { groupId: string }) {
  const model = useGroupDetail(groupId);
  const actor = useCurrentUser();
  const leaveAction = useAction();
  const [confirmLeave, setConfirmLeave] = useState(false);
  const folderAction = useAction();
  const draftKey = `hireflow-drive-folder:${groupId}`;
  const [folderDraft, setFolderDraft] = useState<string | undefined>(() => sessionStorage.getItem(draftKey) ?? undefined);
  const carryKey = `${draftKey}:carry`;
  const [carryPending, setCarryPending] = useState(() => sessionStorage.getItem(carryKey) === "true");
  const [permissionUrl, setPermissionUrl] = useState<string>();
  const group = model.query.data;
  const awaitingAppointment = group?.leadTransition?.sourceId === actor.id;
  const google = useGoogleConnection(model.canManageMembers && Boolean(group));
  const canWriteDrive = google.data?.status === "CONNECTED" &&
    google.data.scopes?.includes("https://www.googleapis.com/auth/drive.file");
  const folderId = typeof group?.driveBackupFolderId === "string" ? group.driveBackupFolderId : null;
  const folderUrl = folderId ? `https://drive.google.com/drive/folders/${encodeURIComponent(folderId)}` : "";
  const inputUrl = folderDraft ?? folderUrl;
  const folderChanged = inputUrl.trim() !== folderUrl ||
    Boolean(inputUrl.trim()) !== Boolean(group?.driveBackupEnabledAt);
  const [search, setSearch] = useState("");
  const [memberIds, setMemberIds] = useState<string[]>([]);
  const [removeMemberIds, setRemoveMemberIds] = useState<string[]>([]);
  const dirty = memberIds.length > 0 || removeMemberIds.length > 0;
  const term = search.trim().toLocaleLowerCase("vi");

  async function connectDrive(url: string) {
    const result = await api<{ url: string }>("/google/connect?returnTo=team", "POST");
    sessionStorage.setItem(draftKey, url);
    sessionStorage.setItem(carryKey, String(carryPending));
    window.location.assign(result.url);
  }

  return (
    <div className="grid gap-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Eyebrow>Tổ chức · {group?.name ?? "Nhóm tuyển dụng"}</Eyebrow>
          <h1 className="m-0 mt-1 text-2xl font-bold tracking-tight text-ink sm:text-3xl">Nhóm của tôi</h1>
          {group?.description && <p className="m-0 mt-1 text-sm text-muted">{group.description}</p>}
        </div>
        <div className="flex flex-wrap items-center gap-2">
        {groupId && (
          <Button type="button" variant="secondary" disabled={model.action.busy || leaveAction.busy}
            onClick={() => setConfirmLeave(true)}>
            Rời nhóm
          </Button>
        )}
        {dirty && (
          <Button
            type="button"
            disabled={model.action.busy}
            onClick={async () => {
              if (await model.saveMembers({ memberIds, removeMemberIds })) {
                setMemberIds([]);
                setRemoveMemberIds([]);
              }
            }}
          >
            Lưu
          </Button>
        )}
        </div>
      </header>
      {groupId && <TeamKpis />}
      {awaitingAppointment && (
        <p className="mb-4 text-sm text-muted" role="status">
          Đợt bàn giao tạm đang chờ Admin bổ nhiệm. Các vị trí chưa đóng trong đợt này sẽ được chuyển khi Admin xác nhận.
        </p>
      )}
      {groupId && actor.role === "HR_LEAD" && <TeamWorkload />}
      <Section title="Thành viên">
        {groupId ? (
          <div className="pt-4">
            <div className="mb-4 w-full sm:max-w-92">
              <Field
                label="Tìm theo tên hoặc email"
                type="search"
                required={false}
                value={search}
                onChange={setSearch}
              />
            </div>
            <Data q={model.query}>
              {(group) => (
                <GroupMembersTable
                  members={list(group.users).filter((user) =>
                    `${user.fullName} ${user.email}`.toLocaleLowerCase("vi").includes(term),
                  )}
                  available={model.availableMembers}
                  memberIds={memberIds}
                  onChange={setMemberIds}
                  editable={model.canManageMembers}
                  busy={model.action.busy}
                  removeMemberIds={removeMemberIds}
                  onToggleRemove={(id) =>
                    setRemoveMemberIds((previous) =>
                      previous.includes(id)
                        ? previous.filter((value) => value !== id)
                        : [...previous, id],
                    )
                  }
                  canRemoveMember={model.canRemoveMember}
                  showEmail
                  linkMembers={actor.role === "HR_LEAD"}
                  empty={term ? "Không tìm thấy thành viên phù hợp." : undefined}
                />
              )}
            </Data>
            {model.users.isError && (
              <p role="alert">Không tải được danh sách tài khoản chưa thuộc nhóm.</p>
            )}
          </div>
        ) : (
          <p className="text-muted">Tài khoản của bạn chưa thuộc nhóm tuyển dụng.</p>
        )}
      </Section>
      {model.canManageMembers && group && (
        <Section title="Sao lưu CV trên Google Drive">
          <form className="pt-4" onSubmit={(event) => {
            event.preventDefault();
            const url = inputUrl.trim();
            if (folderAction.busy || !folderChanged) return;
            void folderAction.run(async () => {
              if (url && !google.isSuccess) {
                const status = await google.refetch();
                if (!status.isSuccess) throw new Error("Chưa kiểm tra được kết nối Google. Hãy thử lại.");
                if (status.data.status !== "CONNECTED" ||
                  !status.data.scopes?.includes("https://www.googleapis.com/auth/drive.file")) {
                  await connectDrive(url);
                  return;
                }
              } else if (url && !canWriteDrive) {
                await connectDrive(url);
                return;
              }
              const selected = permissionUrl === url ? await chooseDriveFolder() : undefined;
              if (permissionUrl === url && !selected) return;
              const destination = selected ? `https://drive.google.com/drive/folders/${encodeURIComponent(selected)}` : url;
              try {
                const result = await api("/google/drive-backup-folder", "PATCH", { url: destination, carryPending });
                sessionStorage.removeItem(draftKey);
                sessionStorage.removeItem(carryKey);
                setCarryPending(false);
                setFolderDraft(undefined);
                setPermissionUrl(undefined);
                return result;
              } catch (error) {
                if (error instanceof Error && error.message.includes("chưa có quyền ghi"))
                  setPermissionUrl(url);
                throw error;
              }
            });
          }}>
            <div className="flex flex-wrap items-end gap-3">
              <div className="min-w-0 flex-1">
                <Field
                  label="Đường dẫn thư mục Google Drive"
                  value={inputUrl}
                  onChange={setFolderDraft}
                  maxLength={2048}
                  required={false}
                  disabled={folderAction.busy}
                />
              </div>
              <Button type="submit" disabled={folderAction.busy || !folderChanged}>
                Cập nhật
              </Button>
            </div>
            {folderId && folderChanged && inputUrl.trim() && (
              <label className="mt-2 flex gap-2 text-sm">
                <input type="checkbox" checked={carryPending} disabled={folderAction.busy}
                  onChange={(event) => setCarryPending(event.target.checked)} />
                Sao lưu các CV còn chờ vào thư mục mới
              </label>
            )}
            <p className="mb-0 mt-2 text-sm text-muted" role="status">
              {permissionUrl && permissionUrl === inputUrl.trim()
                ? "Bấm Cập nhật để cấp quyền cho thư mục trên Google Drive."
                : "Để trống rồi bấm Cập nhật để tắt sao lưu."}
            </p>
          </form>
          <DriveBackupStatus />
        </Section>
      )}
      {group && actor.role === "HR_LEAD" && (
        <LeadTransitionPanel groupId={groupId} isAdmin={false} members={list(group.users)} disabled={dirty} />
      )}
      <ConfirmActionDialog
        open={confirmLeave}
        title="Rời nhóm tuyển dụng?"
        confirmLabel="Rời nhóm"
        busy={leaveAction.busy}
        autoFocusCancel
        onClose={() => setConfirmLeave(false)}
        onConfirm={async () => {
          if (await leaveAction.run(() => api("/me/group/leave", "POST")))
            window.location.reload();
        }}
      >
        {awaitingAppointment
          ? "Nếu bạn còn đứng tên vị trí chưa đóng, Admin cần hoàn tất bổ nhiệm và chuyển các vị trí đó trước khi bạn có thể rời nhóm."
          : "HireFlow sẽ ngắt các biểu mẫu bạn đã kết nối với nhóm khi bạn rời."}
        {dirty && " Các thay đổi thành viên chưa lưu sẽ bị bỏ."}
      </ConfirmActionDialog>
    </div>
  );
}
