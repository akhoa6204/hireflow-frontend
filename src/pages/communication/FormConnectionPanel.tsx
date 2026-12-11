import { useForms } from "./useForms";
import { Button, Field, Select } from "../../components/ui";
import { Section } from "../../components/erp";

export function FormConnectionPanel({ model }: { model: ReturnType<typeof useForms>["connection"] }) {
  const { a, url, setUrl, inspectedForm, mode, setMode, jobQuestion, setJobQuestion, questions, choices, inspectForm, connectForm, availableJobs } = model;

  return (
    <Section title="Kết nối Google Forms">
      <div className="pt-4">
      <p className="m-0 mt-1 wrap-anywhere text-sm text-muted">
        Dán đường dẫn chỉnh sửa để đọc câu hỏi và chọn vị trí tuyển dụng.
      </p>
      <form
        className="grid min-w-0 gap-[0.85rem] [&_label]:min-w-0 mt-4"
        onSubmit={inspectForm}
      >
        <Field
          label="Đường dẫn chỉnh sửa trên Google Forms"
          value={url}
          onChange={setUrl}
          type="url"
          required
        />
        <Button disabled={a.busy}>Đọc câu hỏi</Button>
      </form>
      {inspectedForm && (
        <form
          onSubmit={connectForm}
          className="grid min-w-0 gap-[0.85rem] [&_label]:min-w-0 mt-5 border-t border-line pt-5"
        >
          <h3 className="m-0 wrap-anywhere text-base font-[650]">
            {inspectedForm.info?.title || "Ánh xạ biểu mẫu"}
          </h3>
          <div className="grid min-w-0 gap-[0.85rem] [&_label]:min-w-0">
            {[
              ["fullName", "Họ tên"],
              ["email", "Email"],
              ["phone", "Điện thoại"],
              ["cv", "CV"],
            ].map(([k, l]) => (
              <Select
                key={k}
                label={l}
                name={k}
                required={k !== "phone"}
                options={questions
                  .filter((x) =>
                    k === "cv"
                      ? !!x.q.fileUploadQuestion
                      : !!x.q.textQuestion,
                  )
                  .map((x) => [x.id, x.title])}
              />
            ))}
            <Select
              label="Phạm vi tuyển dụng"
              value={mode}
              onChange={setMode}
              options={[
                ["SINGLE_JOB", "Một vị trí"],
                ["MULTIPLE_JOBS", "Nhiều vị trí"],
              ]}
            />
            {mode === "SINGLE_JOB" ? (
              <Select
                label="Vị trí tuyển dụng"
                name="single"
                required
                options={availableJobs}
              />
            ) : (
              <Select
                label="Câu hỏi vị trí"
                value={jobQuestion}
                onChange={setJobQuestion}
                options={questions
                  .filter((x) =>
                    ["RADIO", "DROP_DOWN"].includes(
                      x.q.choiceQuestion?.type,
                    ),
                  )
                  .map((x) => [x.id, x.title])}
              />
            )}
          </div>
          {mode === "MULTIPLE_JOBS" &&
            choices.map((x, i) => (
              <Select
                key={i}
                label={x.value}
                required
                name={"map" + i}
                options={availableJobs}
              />
            ))}
          <Button
            disabled={
              a.busy || (mode === "MULTIPLE_JOBS" && !choices.length)
            }
          >
            Kết nối và đồng bộ
          </Button>
        </form>
      )}
      </div>
    </Section>
  );
}
