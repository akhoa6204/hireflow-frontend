import { JobFields } from "./JobFields";
import { displayLabel } from "../../lib/labels";
import { fmt } from "../../lib/format";
import {
  Button, Panel
} from "../../components/ui";
import type { Row } from "../../services/types";
import type { FormEventHandler } from "react";

export function JobDescription({ job: j, ownsJob: own, busy, updateJob, transitionJob, duplicateJob }: {
  job: Row;
  ownsJob: boolean;
  busy: boolean;
  updateJob: FormEventHandler<HTMLFormElement>;
  transitionJob: (status: string) => void;
  duplicateJob: () => void;
}) {
  return (
    <Panel title="Mô tả công việc">
      <p className="my-[0.45rem] mx-0 whitespace-pre-wrap wrap-anywhere font-[inherit]">
        {j.description}
      </p>
      <p className="my-[0.45rem] mx-0">
        {j.level} · Chỉ tiêu {j.headcount} · Hạn tuyển{" "}
        {fmt(j.deadline)}
      </p>
      {own && (
        <div className="flex items-center gap-[0.6rem] flex-wrap m-[0.65rem_0_1rem]">
          {(
            {
              DRAFT: ["OPEN"],
              OPEN: ["ON_HOLD", "CLOSED"],
              ON_HOLD: ["OPEN", "CLOSED"],
              CLOSED: ["OPEN", "ARCHIVED"],
            } as Record<string, string[]>
          )[j.status]?.map((s) => (
            <Button
              key={s}
              disabled={busy}
              onClick={() => transitionJob(s)}
            >
              {displayLabel(s)}
            </Button>
          ))}
          <Button
            variant="secondary"
            onClick={duplicateJob}
          >
            Nhân bản
          </Button>
        </div>
      )}
      {own && j.status !== "ARCHIVED" && (
        <details>
          <summary className="focus-visible:outline-3 focus-visible:outline-[#2d92ad] focus-visible:outline-offset-2">
            Chỉnh sửa vị trí
          </summary>
          <form
            className="grid gap-4 grid-cols-[repeat(auto-fit,minmax(min(100%,13rem),1fr))] items-end"
            onSubmit={updateJob}
          >
            <JobFields job={j} />
            <Button disabled={busy}>Lưu</Button>
          </form>
        </details>
      )}
    </Panel>
  );
}
