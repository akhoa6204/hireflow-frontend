import { Data, Head } from "../../components/ui";
import { ConfirmActionDialog } from "../../components/ui/ConfirmActionDialog";
import { GroupMembersPanel } from "./GroupMembersPanel";
import { useGroupDetail } from "./useGroupDetail";

export function GroupDetail() {
  const model = useGroupDetail();
  return (
    <>
      <Head title={model.query.data?.name || "Chi tiết nhóm"} />

      <Data q={model.query}>
        {(group) => <GroupMembersPanel group={group} model={model} />}
      </Data>
      <ConfirmActionDialog
        open={Boolean(model.member)}
        title="Gỡ thành viên khỏi nhóm?"
        confirmLabel="Xác nhận"
        danger
        busy={model.action.busy}
        onClose={() => model.setMember(undefined)}
        onConfirm={model.removeMember}
      >
        Hệ thống sẽ chặn thao tác nếu thành viên còn công việc cần bàn giao.
      </ConfirmActionDialog>
    </>
  );
}
