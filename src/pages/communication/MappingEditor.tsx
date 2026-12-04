import { Button, Data, Panel } from "../../components/ui";
import type { Row } from "../../services/types";
import { ApplicantQuestionFields } from "./ApplicantQuestionFields";
import { CustomQuestionFields } from "./CustomQuestionFields";
import { JobMappingFields } from "./JobMappingFields";
import type { useFormDetail } from "./useFormDetail";

export function MappingEditor({ record, model }: {
  record: Row;
  model: ReturnType<typeof useFormDetail>;
}) {
  const { questions, saveAction, saveMapping, keys } = model;
  return (
    <Panel title="Sửa ánh xạ">

      <Data q={questions}>
        {() => (
          <form
            className="grid min-w-0 gap-[0.85rem] [&_label]:min-w-0"
            onSubmit={saveMapping}
          >
            <ApplicantQuestionFields model={model} record={record} />
            <CustomQuestionFields model={model} />
            <JobMappingFields model={model} record={record} />
            <Button
              className="justify-self-start"
              disabled={saveAction.busy || !keys.length}
            >
              Lưu ánh xạ
            </Button>
          </form>
        )}
      </Data>
    </Panel>
  );
}
