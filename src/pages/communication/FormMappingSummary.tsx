import {
  DataTable, Panel
} from "../../components/ui";
import type { Row } from "../../services/types";

export function FormMappingSummary({ mappings, customFields }: {
  mappings: Row[];
  customFields: Row[];
}) {
  return (
    <>
      <Panel title="Ánh xạ vị trí tuyển dụng">
        <DataTable
          rows={mappings}
          columns={[
            [
              "Lựa chọn trên biểu mẫu",
              (mapping) =>
                mapping.optionValue === "__SINGLE__"
                  ? "Mặc định"
                  : mapping.optionValue,
            ],
            ["Mã công việc", (mapping) => mapping.jobGroup.job.code],
            [
              "Vị trí tuyển dụng",
              (mapping) => mapping.jobGroup.job.title,
            ],
          ]}
          empty="Chưa có ánh xạ vị trí tuyển dụng."
        />
      </Panel>
      {customFields.length > 0 && (
        <Panel title="Trường tùy chỉnh">
          <ul className="m-0 flex list-none flex-wrap gap-2 p-0 [&>li]:max-w-full [&>li]:wrap-anywhere [&>li]:rounded-lg [&>li]:bg-accent-soft [&>li]:px-[0.65rem] [&>li]:py-[0.35rem] [&>li]:text-accent-hover">
            {customFields.map((field) => (
              <li key={field.questionId}>{field.label}</li>
            ))}
          </ul>
        </Panel>
      )}
    </>
  );
}
