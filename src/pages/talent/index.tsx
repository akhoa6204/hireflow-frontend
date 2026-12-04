import { Head } from "../../components/ui";
import { ConfirmActionDialog } from "../../components/ui/ConfirmActionDialog";
import { TalentCandidates } from "./TalentCandidates";
import { TalentReinviteDialog } from "./TalentReinviteDialog";
import { useTalent } from "./useTalent";

export function Talent() {
  const model = useTalent();
  return (
    <>
      <Head
        title="Ứng viên tiềm năng"
        sub="Ứng viên tiềm năng còn thời hạn lưu trữ"
      />

      <TalentCandidates model={model} />
      <ConfirmActionDialog
        open={model.pendingRevokeId !== null}
        title="Gỡ khỏi danh sách ứng viên tiềm năng?"
        confirmLabel="Thu hồi"
        danger
        autoFocusCancel
        onClose={() => model.setPendingRevokeId(null)}
        onConfirm={model.revoke}
      >
        Ứng viên sẽ được gỡ khỏi danh sách ứng viên tiềm năng.
      </ConfirmActionDialog>
      <TalentReinviteDialog model={model} />
    </>
  );
}
