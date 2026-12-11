import { displayLabel } from "../../lib/labels";
import { Section } from "../../components/erp";
import { Button, Field, Pill, Select } from "../../components/ui";
import type { Row } from "../../services/types";

export function CandidateProposals({
  proposals,
  applicationStatus,
  isLead,
  busy,
  reviewProposal,
}: {
  proposals: Row[];
  applicationStatus: string;
  isLead: boolean;
  busy: boolean;
  reviewProposal: (
    event: React.FormEvent<HTMLFormElement>,
    proposalId: string,
  ) => void;
}) {
  return (
    <Section title="Đề xuất tuyển dụng">
      {proposals.length === 0 && (
        <p className="m-0 py-3 text-sm text-muted">
          Chưa có đề xuất. Đề nghị tuyển dụng cần trưởng nhóm duyệt.
        </p>
      )}
      {proposals.map((p) => (
        <div className="border-b border-line py-3 px-0" key={p.id}>
          <div className="flex flex-wrap items-center gap-2">
            <strong className="text-ink">{displayLabel(p.proposedStatus)}</strong>
            <Pill v={p.status} />
          </div>
          <p className="m-0 mt-1 text-xs text-muted">
            {p.proposer?.fullName}
            {p.reviewer?.fullName && ` · Duyệt bởi ${p.reviewer.fullName}`}
          </p>
          {p.reason && <p className="m-0 mt-1 text-sm text-ink">{p.reason}</p>}
          {isLead &&
            p.status === "PENDING" &&
            (p.proposedStatus === "OFFER"
              ? applicationStatus === "EVALUATION"
              : ["SCREENING", "INTERVIEW", "EVALUATION", "OFFER"].includes(
                  applicationStatus,
                )) && (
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
                {p.proposedStatus === "REJECTED" && p.potential && (
                  <Field
                    label="Bằng chứng đồng ý danh sách ứng viên tiềm năng"
                    name="consent"
                    required={false}
                  />
                )}
                <Button disabled={busy}>Xác nhận</Button>
              </form>
            )}
        </div>
      ))}
    </Section>
  );
}
