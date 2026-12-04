import {
  Button, Select
} from "../../components/ui";
import { list } from "../../lib/format";
import type { Row } from "../../services/types";

import type { useFormDetail } from "./useFormDetail";

export function JobMappingFields({ record, model }: {
  record: Row;
  model: ReturnType<typeof useFormDetail>;
}) {
  const { jobQuestion, jobValues, keys, options, addMapping, removeMapping } = model;
  return (
    <fieldset className="m-0 grid min-w-0 gap-[0.85rem] rounded-xl border border-line p-4 [&_label]:min-w-0 [&_legend]:px-[0.35rem] [&_legend]:font-[650]">
      <legend>Vị trí tuyển dụng</legend>
      {keys.map((key) => {
        const mapping = list(record.mappings).find(
          (item) => item.id === key,
        );
        const choices =
          mapping &&
            !options.some(([value]) => value === mapping.jobGroupId)
            ? [
              ...options,
              [mapping.jobGroupId, mapping.jobGroup.job.title] as [
                string,
                string,
              ],
            ]
            : options;
        return (
          <div className="grid gap-2 sm:grid-cols-2" key={key}>
            {record.mode === "MULTIPLE_JOBS" && (
              <Select
                key={jobQuestion}
                label="Lựa chọn trên Google Forms"
                name={`option-${key}`}
                options={jobValues}
                defaultValue={mapping?.optionValue}
              />
            )}
            <Select
              label="Vị trí tuyển dụng"
              name={`allocation-${key}`}
              options={choices}
              defaultValue={mapping?.jobGroupId}
            />
            {record.mode === "MULTIPLE_JOBS" && keys.length > 1 && (
              <Button
                type="button"
                variant="secondary"
                onClick={() => removeMapping(key)}
              >
                Bỏ ánh xạ
              </Button>
            )}
          </div>
        );
      })}
      {record.mode === "MULTIPLE_JOBS" && keys.length < 100 && (
        <Button
          type="button"
          variant="secondary"
          onClick={addMapping}
        >
          Thêm ánh xạ
        </Button>
      )}
    </fieldset>
  );
}
