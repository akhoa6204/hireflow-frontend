import { Data, Head } from "../../components/ui";
import { ConfirmActionDialog } from "../../components/ui/ConfirmActionDialog";
import { UserDetailsPanel } from "./UserDetailsPanel";
import { useUserDetail } from "./useUserDetail";

export function UserDetail() {
  const model = useUserDetail();
  return (
    <>
      <Head title={model.query.data?.fullName || "Chi tiết tài khoản"} />

      <Data q={model.query}>
        {(user) => <UserDetailsPanel user={user} model={model} />}
      </Data>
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
