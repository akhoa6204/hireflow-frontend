import { api } from "../../services/http";
import { useId, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { HeaderAction } from "../../components/layout/HeaderAction";
import { Button, Data, Pill } from "../../components/ui";
import { ConfirmActionDialog } from "../../components/ui/ConfirmActionDialog";
import { InviteUserPage } from "./InviteUserPage";
import { UserDetailsPanel } from "./UserDetailsPanel";
import { useUserDetail } from "./useUserDetail";

export function UserDetail({ creating = false }: { creating?: boolean }) {
  const { id } = useParams();
  return creating ? <InviteUserPage /> : <UserEditor key={id} />;
}

function UserEditor() {
  const model = useUserDetail();
  const navigate = useNavigate();
  const formId = useId();
  const [draftName, setDraftName] = useState<string>();
  const [draftRole, setDraftRole] = useState<string>();
  const [confirmPasswordReset, setConfirmPasswordReset] = useState(false);
  const [confirmExit, setConfirmExit] = useState(false);
  const user = model.query.data;
  const name = draftName ?? user?.fullName ?? "";
  const isAdmin = model.actor.role === "ADMIN";
  const canEditRole = isAdmin && Boolean(user) && user.groupId === null &&
    (user.role === "RECRUITER" || user.role === "HR_LEAD");
  const role = draftRole ?? user?.role ?? "";
  const dirty = (draftName !== undefined && draftName !== user?.fullName) ||
    (canEditRole && role !== user?.role);
  const listPath = isAdmin ? "/users" : "/team";

  return (
    <div className="grid gap-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <h1 className="m-0 wrap-anywhere text-3xl font-bold tracking-tight">
            {user?.fullName || "Chi tiết tài khoản"}
          </h1>
          <div className="mt-2 flex flex-wrap items-center gap-1 text-sm text-muted">
            <span
              className="mr-1 min-w-0 max-w-[min(36rem,65%)] truncate"
              title={user?.email}
            >
              {user?.email ?? "Thông tin tài khoản"}
            </span>
            {isAdmin && dirty ? (
              <HeaderAction
                icon="save"
                label="Lưu"
                type="submit"
                form={formId}
                disabled={model.action.busy || !name.trim()}
              />
            ) : isAdmin ? (
              <HeaderAction
                icon="add"
                label="Tạo mới"
                onClick={() => navigate("/users/new")}
              />
            ) : null}
            <HeaderAction
              icon="logout"
              label="Thoát"
              disabled={model.action.busy}
              onClick={() =>
                dirty ? setConfirmExit(true) : navigate(listPath)
              }
            />
          </div>
        </div>
        {user && (
          <div className="flex flex-wrap items-center gap-2">
            <Pill v={user.status} />
            {isAdmin && user.role !== "ADMIN" && user.status === "ACTIVE" && (
              <Button
                type="button"
                variant="secondary"
                disabled={model.action.busy}
                onClick={() => setConfirmPasswordReset(true)}
              >
                Đặt lại mật khẩu
              </Button>
            )}
          </div>
        )}
      </header>

      <Data q={model.query}>
        {(record) => (
          <UserDetailsPanel
            user={record}
            model={model}
            formId={formId}
            name={name}
            onNameChange={setDraftName}
            role={role}
            canEditRole={canEditRole}
            onRoleChange={setDraftRole}
            onSave={async (event) => {
              if (!dirty || model.action.busy) {
                event.preventDefault();
                return;
              }
              if (await model.saveDetails(event)) {
                setDraftName(undefined);
                setDraftRole(undefined);
              }
            }}
          />
        )}
      </Data>
      <ConfirmActionDialog
        open={confirmPasswordReset}
        title="Gửi mật khẩu tạm?"
        confirmLabel="Gửi mật khẩu tạm"
        busy={model.action.busy}
        autoFocusCancel
        onClose={() => {
          if (!model.action.busy) setConfirmPasswordReset(false);
        }}
        onConfirm={async () => {
          if (!user || model.action.busy) return;
          if (
            await model.action.run(() =>
              api(`/users/${user.id}/password-reset`, "POST"),
            )
          ) {
            setConfirmPasswordReset(false);
          }
        }}
      >
        HireFlow sẽ gửi mật khẩu dùng một lần đến <strong>{user?.email}</strong>
        . Mật khẩu tạm có hiệu lực 30 phút.
      </ConfirmActionDialog>
      <ConfirmActionDialog
        open={confirmExit}
        title="Bỏ thay đổi chưa lưu?"
        confirmLabel="Bỏ thay đổi và thoát"
        danger
        autoFocusCancel
        onClose={() => setConfirmExit(false)}
        onConfirm={() => navigate(listPath)}
      >
        Các chỉnh sửa chưa lưu sẽ bị mất khi bạn quay về danh sách.
      </ConfirmActionDialog>
      <ConfirmActionDialog
        open={model.confirming}
        title="Kích hoạt lại tài khoản?"
        confirmLabel="Kích hoạt lại"
        busy={model.action.busy}
        onClose={() => model.setConfirming(false)}
        onConfirm={model.reactivateUser}
      >
        Người dùng sẽ có thể đăng nhập lại và cần kết nối lại tài khoản Google.
      </ConfirmActionDialog>
    </div>
  );
}
