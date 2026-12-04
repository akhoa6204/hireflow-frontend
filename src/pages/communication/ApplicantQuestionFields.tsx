import {
  Select
} from "../../components/ui";
import type { Row } from "../../services/types";

import type { useFormDetail } from "./useFormDetail";

export function ApplicantQuestionFields({ record, model }: {
  record: Row;
  model: ReturnType<typeof useFormDetail>;
}) {
  const { jobQuestion, setJobQuestion, jobQuestions, questionOptions } = model;
  return (
    <fieldset className="m-0 grid min-w-0 gap-[0.85rem] rounded-xl border border-line p-4 [&_label]:min-w-0 [&_legend]:px-[0.35rem] [&_legend]:font-[650]">
      <legend>Câu hỏi hồ sơ</legend>
      <p className="m-0 mt-1 wrap-anywhere text-sm text-muted">
        Chọn câu hỏi theo tên hiển thị trên Google Forms.
      </p>
      <div className="grid min-w-0 grid-cols-[repeat(auto-fit,minmax(min(100%,15rem),1fr))] gap-[0.85rem]">
        {[
          ["fullName", "Họ tên"],
          ["email", "Email"],
          ["cv", "CV"],
          ["phone", "Số điện thoại"],
        ].map(([key, label]) => (
          <Select
            key={key}
            label={label}
            name={key}
            options={questionOptions(key === "cv" ? "file" : "text")}
            defaultValue={record.fieldMapping?.[key] ?? ""}
            required={key !== "phone"}
          />
        ))}
        {record.mode === "MULTIPLE_JOBS" && (
          <Select
            label="Câu hỏi vị trí"
            name="job"
            value={jobQuestion}
            onChange={setJobQuestion}
            options={jobQuestions.map((question) => [
              question.id,
              question.title,
            ])}
          />
        )}
      </div>
    </fieldset>
  );
}
