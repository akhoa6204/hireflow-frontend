import { useState } from "react";
import { api } from "../../services/http";
import { Button, Data, Head } from "../../components/ui";
import { ConfirmActionDialog } from "../../components/ui/ConfirmActionDialog";
import { UserDetailsPanel } from "./UserDetailsPanel";
import { useUserDetail } from "./useUserDetail";

export function UserDetail() {
  const model = useUserDetail();
  const user = model.query.data;
  const [confirmPasswordReset, setConfirmPasswordReset] = useState(false);
  return (
    <>
      <Head title={user?.fullName || "Chi tiết tài khoản"}>
        {model.actor.role === "ADMIN" && user?.role !== "ADMIN" && user?.status === "ACTIVE" && (
          <Button type="button" variant="secondary" disabled={model.action.busy}
            onClick={() => setConfirmPasswordReset(true)}>Đặt lại mật khẩu</Button>
        )}
      </Head>

      <Data q={model.query}>
        {(user) => <UserDetailsPanel user={user} model={model} />}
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
        open={model.confirming}
        title="Kích hoạt lại tài khoản?"
        confirmLabel="Kích hoạt lại"
        busy={model.action.busy}
        onClose={() => model.setConfirming(false)}
        onConfirm={model.reactivateUser}
      >
        Người dùng sẽ có thể đăng nhập lại và cần kết nối lại tài khoản Google.
      </ConfirmActionDialog>
    </>
  );
}
