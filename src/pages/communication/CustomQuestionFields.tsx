import {
  Button, Field, Select
} from "../../components/ui";

import type { useFormDetail } from "./useFormDetail";

export function CustomQuestionFields({ model }: {

  model: ReturnType<typeof useFormDetail>;
}) {
  const { custom, customQuestions, addCustom, removeCustom } = model;
  return (
    <fieldset className="m-0 grid min-w-0 gap-[0.85rem] rounded-xl border border-line p-4 [&_label]:min-w-0 [&_legend]:px-[0.35rem] [&_legend]:font-[650]">
      <legend>Trường tùy chỉnh</legend>
      <p className="m-0 text-sm text-muted">
        Thêm câu hỏi văn bản hoặc lựa chọn từ Google Forms để hiển thị
        câu trả lời trong hồ sơ ứng viên.
      </p>
      {custom.map((field, index) => (
        <div
          className="grid items-end gap-2 sm:grid-cols-[1fr_1fr_auto]"
          key={field.key}
        >
          <Field
            label="Tên hiển thị"
            name={`custom-label-${field.key}`}
            defaultValue={field.label}
            maxLength={100}
          />
          <Select
            label="Câu hỏi trên Google Forms"
            name={`custom-question-${field.key}`}
            options={customQuestions}
            defaultValue={field.questionId}
          />
          <Button
            type="button"
            variant="secondary"
            aria-label={`Gỡ trường tùy chỉnh ${index + 1}`}
            onClick={() => removeCustom(field.key)}
          >
            Gỡ
          </Button>
        </div>
      ))}
      <Button
        type="button"
        variant="secondary"
        className="justify-self-start"
        disabled={!customQuestions.length || custom.length >= 25}
        onClick={addCustom}
      >
        Thêm trường tùy chỉnh
      </Button>
    </fieldset>
  );
}
