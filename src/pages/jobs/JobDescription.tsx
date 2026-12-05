import { fmt } from "../../lib/format";
import { Panel } from "../../components/ui";
import type { Row } from "../../services/types";
import type { ReactNode } from "react";

export function JobDescription({
  job: j,
  children,
}: {
  job: Row;
  children?: ReactNode;
}) {
  return (
    <Panel title="Mô tả công việc">
      <p className="my-[0.45rem] mx-0 line-clamp-3 whitespace-pre-wrap wrap-anywhere font-[inherit]">
        {j.description}
      </p>
      <p className="my-[0.45rem] mx-0">
        {j.level} · Chỉ tiêu {j.headcount} · Hạn tuyển {fmt(j.deadline)}
      </p>
      {children}
    </Panel>
  );
}
