import { fmt } from "../../lib/format";
import { Button, Panel } from "../../components/ui";
import type { Row } from "../../services/types";
import type { ReactNode } from "react";

export function JobDescription({
  job: j,
  ownsJob: own,
  busy,
  children,
  duplicateJob,
}: {
  job: Row;
  ownsJob: boolean;
  busy: boolean;
  children?: ReactNode;
  duplicateJob: () => void;
}) {
  return (
    <Panel title="Mô tả công việc">
      <p className="my-[0.45rem] mx-0 whitespace-pre-wrap wrap-anywhere font-[inherit]">
        {j.description}
      </p>
      <p className="my-[0.45rem] mx-0">
        {j.level} · Chỉ tiêu {j.headcount} · Hạn tuyển {fmt(j.deadline)}
      </p>
      {own && (
        <div className="flex items-center gap-[0.6rem] flex-wrap m-[0.65rem_0_1rem]">
          <Button variant="secondary" disabled={busy} onClick={duplicateJob}>
            Nhân bản
          </Button>
        </div>
      )}
      {children}
    </Panel>
  );
}
