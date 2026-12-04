import { displayLabel } from "../../lib/labels";
import {
  Button, Field, Panel,
  Pill,
  Select
} from "../../components/ui";
import type { Row } from "../../services/types";

export function CandidateProposals({ proposals, isLead, busy, reviewProposal }: {
  proposals: Row[];
  isLead: boolean;
  busy: boolean;
  reviewProposal: (event: React.FormEvent<HTMLFormElement>, proposalId: string) => void;
}) {
  return (
    <Panel title="Đề xuất quyết định tuyển dụng">
      {proposals.length === 0 && (
        <p className="text-sm text-muted">
          Chưa có đề xuất. Khi chuyên viên tuyển dụng gửi đề xuất từ
          chối hoặc gửi đề nghị tuyển dụng, trưởng nhóm tuyển dụng sẽ
          xem và duyệt tại đây.
        </p>
      )}
      {proposals.map((p) => (
        <div className="border-b border-line py-3 px-0" key={p.id}>
          <strong>{displayLabel(p.proposedStatus)}</strong>{" "}
          <Pill v={p.status} />
          <p className="my-[0.45rem] mx-0">{p.reason}</p>
          {isLead && p.status === "PENDING" && (
            <form
              className="grid gap-4 items-end flex-wrap mt-4 [&_label]:flex-[1_1_9rem]"
              onSubmit={(event) => reviewProposal(event, p.id)}
            >
              <Select
                label="Quyết định"
                name="decision"
                options={[
                  ["approve", "Duyệt"],
                  ["decline", "Từ chối đề xuất"],
                ]}
              />
              <Field label="Lý do" name="reason" />
              <Field
                label="Bằng chứng đồng ý danh sách ứng viên tiềm năng"
                name="consent"
                required={false}
              />
              <Button disabled={busy}>Xác nhận</Button>
            </form>
          )}
        </div>
      ))}
    </Panel>
  );
}
