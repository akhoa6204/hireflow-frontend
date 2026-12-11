import { Eyebrow } from "../../components/erp";
import { ConfirmActionDialog } from "../../components/ui/ConfirmActionDialog";
import { TalentCandidates } from "./TalentCandidates";
import { useTalent } from "./useTalent";

export function Talent() {
  const model = useTalent();
  return (
    <div className="grid gap-5">
      <header>
        <Eyebrow>Kho ứng viên · lưu 2 tháng</Eyebrow>
        <h1 className="m-0 mt-1 text-2xl font-bold tracking-tight text-ink sm:text-3xl">Ứng viên tiềm năng</h1>
        <p className="m-0 mt-1 text-sm text-muted">Ứng viên đã từ chối nhưng đồng ý lưu hồ sơ, để mời lại khi có vị trí phù hợp.</p>
      </header>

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
    </div>
  );
}
