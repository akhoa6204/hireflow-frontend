import type { useApplicationDetail } from "./useApplicationDetail";
import {
  Button, Panel, Select
} from "../../components/ui";
import { PipelineAction } from "./PipelineAction";
import type { FormEventHandler } from "react";

export function CandidatePipeline({ pipeline, transferOptions, busy, transferOwner }: {
  pipeline: ReturnType<typeof useApplicationDetail>["pipeline"];
  transferOptions: [string, string][];
  busy: boolean;
  transferOwner: FormEventHandler<HTMLFormElement>;
}) {
  return (
    <Panel title="Tiến trình tuyển dụng">
      <PipelineAction pipeline={pipeline} busy={busy} />
      {transferOptions.length > 0 && (
        <form
          className="grid gap-4 items-end flex-wrap mt-4 [&_label]:flex-[1_1_9rem]"
          onSubmit={transferOwner}
        >
          <Select
            label="Chuyển người phụ trách trong nhóm"
            name="uid"
            options={transferOptions}
          />
          <Button disabled={busy}>Chuyển</Button>
        </form>
      )}
    </Panel>
  );
}
