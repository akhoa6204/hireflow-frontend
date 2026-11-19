import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Button, Data, DataTable, Field, Head, Msg, Panel, Pill, Select } from "../../components/ui";
import { useAction, useData } from "../../hooks/useRequests";
import { useCurrentUser } from "../../hooks/useCurrentUser";
import { fmt, form as readForm, list } from "../../lib/format";
import { api } from "../../services/http";
import type { Row } from "../../services/types";
import "./forms.css";

function MappingEditor({ record, onSaved }: { record: Row; onSaved: () => void }) {
  const actor = useCurrentUser();
  const jobs = useData("/jobs?status=OPEN&assigned=true&limit=100");
  const action = useAction();
  const questions = useData(`/forms/${record.id}/questions`);
  const [jobQuestion, setJobQuestion] = useState<string>(record.fieldMapping?.job ?? "");
  const questionRows = list(questions.data);
  const jobQuestions = questionRows.filter(question => list(question.options).length > 0);
  const jobValues: [string, string][] = list(jobQuestions.find(question => question.id === jobQuestion)?.options)
    .map(value => [value, value]);
  const questionOptions = (type: string): [string, string][] => questionRows
    .filter(question => question.type === type)
    .map(question => [question.id, question.title]);
  const [keys, setKeys] = useState<string[]>(() => list(record.mappings).map(mapping => mapping.id));
  const [custom, setCustom] = useState(() => list(record.fieldMapping?.custom).map(field => ({
    key: crypto.randomUUID(), label: String(field.label), questionId: String(field.questionId),
  })));
  const customQuestions: [string, string][] = questionRows
    .filter(question => question.customSupported)
    .map(question => [question.id, question.title]);
  const options: [string, string][] = list(jobs.data).flatMap(job => list(job.groups)
    .filter(group => group.active && group.groupId === actor.groupId)
    .map(group => [group.id, `${job.code} · ${job.title}`] as [string, string]));
  return <Panel title="Sửa ánh xạ">
    <Msg a={action} />
    <Data q={questions}>{() => <form className="forms-fields" onSubmit={event => {
      const fields = readForm(event);
      void action.run(async () => {
        await api(`/forms/${record.id}`, "PATCH", {
          fieldMapping: {
            ...Object.fromEntries(["fullName", "email", "cv", "phone", "job"].filter(key => fields[key]).map(key => [key, fields[key]])),
            custom: custom.map(({ key }) => ({
              label: fields[`custom-label-${key}`],
              questionId: fields[`custom-question-${key}`],
            })),
          },
          jobMappings: keys.map(key => ({
            optionValue: record.mode === "SINGLE_JOB" ? "__SINGLE__" : fields[`option-${key}`],
            jobGroupId: fields[`allocation-${key}`],
          })),
        });
        onSaved();
      });
    }}>
      <fieldset className="forms-fieldset">
        <legend>Câu hỏi hồ sơ</legend>
        <p className="forms-meta">Chọn câu hỏi theo tên hiển thị trên Google Forms.</p>
        <div className="forms-field-grid">
        {[["fullName", "Họ tên"], ["email", "Email"], ["cv", "CV"], ["phone", "Số điện thoại"]].map(([key, label]) => (
          <Select key={key} label={label} name={key} options={questionOptions(key === "cv" ? "file" : "text")}
            defaultValue={record.fieldMapping?.[key] ?? ""} required={key !== "phone"} />
        ))}
        {record.mode === "MULTIPLE_JOBS" && (
          <Select label="Câu hỏi vị trí" name="job" value={jobQuestion} onChange={setJobQuestion}
            options={jobQuestions.map(question => [question.id, question.title])} />
        )}
        </div>
      </fieldset>
      <fieldset className="forms-fieldset">
        <legend>Trường tùy chỉnh</legend>
        <p className="m-0 text-sm text-muted">Thêm câu hỏi văn bản hoặc lựa chọn từ Google Forms để hiển thị câu trả lời trong hồ sơ ứng viên.</p>
        {custom.map((field, index) => (
          <div className="grid items-end gap-2 sm:grid-cols-[1fr_1fr_auto]" key={field.key}>
            <Field label="Tên hiển thị" name={`custom-label-${field.key}`} defaultValue={field.label} maxLength={100} />
            <Select label="Câu hỏi trên Google Forms" name={`custom-question-${field.key}`}
              options={customQuestions} defaultValue={field.questionId} />
            <Button type="button" variant="secondary" aria-label={`Gỡ trường tùy chỉnh ${index + 1}`}
              onClick={() => setCustom(current => current.filter(item => item.key !== field.key))}>Gỡ</Button>
          </div>
        ))}
        <Button type="button" variant="secondary" className="justify-self-start"
          disabled={!customQuestions.length || custom.length >= 25}
          onClick={() => setCustom(current => [...current, { key: crypto.randomUUID(), label: "", questionId: "" }])}>Thêm trường tùy chỉnh</Button>
      </fieldset>
      <fieldset className="forms-fieldset">
        <legend>Vị trí tuyển dụng</legend>
      {keys.map(key => {
        const mapping = list(record.mappings).find(item => item.id === key);
        const choices = mapping && !options.some(([value]) => value === mapping.jobGroupId)
          ? [...options, [mapping.jobGroupId, mapping.jobGroup.job.title] as [string, string]]
          : options;
        return <div className="grid gap-2 sm:grid-cols-2" key={key}>
          {record.mode === "MULTIPLE_JOBS" && <Select key={jobQuestion} label="Lựa chọn trên Google Forms" name={`option-${key}`} options={jobValues} defaultValue={mapping?.optionValue} />}
          <Select label="Vị trí tuyển dụng" name={`allocation-${key}`} options={choices} defaultValue={mapping?.jobGroupId} />
          {record.mode === "MULTIPLE_JOBS" && keys.length > 1 && <Button type="button" variant="secondary"
            onClick={() => setKeys(current => current.filter(item => item !== key))}>Bỏ ánh xạ</Button>}
        </div>;
      })}
      {record.mode === "MULTIPLE_JOBS" && keys.length < 100 && <Button type="button" variant="secondary"
        onClick={() => setKeys(current => [...current, crypto.randomUUID()])}>Thêm ánh xạ</Button>}
      </fieldset>
      <Button className="justify-self-start" disabled={action.busy || !keys.length}>Lưu ánh xạ</Button>
    </form>}</Data>
  </Panel>;
}

export function FormDetail() {
  const { id = "" } = useParams();
  const query = useData(`/forms/${encodeURIComponent(id)}`, !!id);
  const action = useAction();
  const [editing, setEditing] = useState(false);
  return (
    <div className="forms-workspace">
      <Link className="forms-back" to="/forms">← Biểu mẫu ứng tuyển</Link>
      <Msg a={action} />
      <Data q={query}>{record => {
        const connected = record.status === "CONNECTED";
        const mappings = list(record.mappings);
        const customFields = list(record.fieldMapping?.custom);
        return (
          <>
            <div className="forms-overview">
              <Head title={record.title || "Chi tiết biểu mẫu"} sub="Google Forms" />
              <dl className="forms-metrics">
                <div><dt>Trạng thái</dt><dd><Pill v={record.status} /></dd></div>
                <div><dt>Vị trí tuyển dụng</dt><dd>{record.mode === "SINGLE_JOB" ? "Một vị trí" : `${mappings.length} ánh xạ`}</dd></div>
                <div><dt>Đồng bộ gần nhất</dt><dd>{record.lastSyncAt ? fmt(record.lastSyncAt) : "Chưa đồng bộ"}</dd></div>
              </dl>
              {record.lastError && <p className="forms-error">Lỗi đồng bộ · {record.lastError}</p>}
              <div className="forms-actions">
                {connected && (
                  <>
                    <Button type="button" disabled={action.busy} onClick={() => void action.run(() => api(`/forms/${record.id}/sync`, "POST"))}>Đồng bộ ngay</Button>
                    <Button type="button" variant="secondary" aria-expanded={editing} aria-controls={editing ? "form-mapping-editor" : undefined} onClick={() => setEditing(value => !value)}>
                      {editing ? "Đóng chỉnh sửa" : "Sửa ánh xạ"}
                    </Button>
                  </>
                )}
                {record.responseUrl && (
                  <Button type="button" variant="secondary" disabled={action.busy} onClick={() => void action.run(() => navigator.clipboard.writeText(record.responseUrl))}>
                    Sao chép link ứng tuyển
                  </Button>
                )}
              </div>
            </div>
            {editing && connected && (
              <div id="form-mapping-editor">
                <MappingEditor key={record.id} record={record} onSaved={() => setEditing(false)} />
              </div>
            )}
            <Panel title="Ánh xạ vị trí tuyển dụng">
              <DataTable rows={mappings} columns={[
                ["Lựa chọn trên biểu mẫu", mapping => mapping.optionValue === "__SINGLE__" ? "Mặc định" : mapping.optionValue],
                ["Mã công việc", mapping => mapping.jobGroup.job.code],
                ["Vị trí tuyển dụng", mapping => mapping.jobGroup.job.title],
              ]} empty="Chưa có ánh xạ vị trí tuyển dụng." />
            </Panel>
            {customFields.length > 0 && (
              <Panel title="Trường tùy chỉnh">
                <ul className="forms-chips">
                  {customFields.map(field => <li key={field.questionId}>{field.label}</li>)}
                </ul>
              </Panel>
            )}
          </>
        );
      }}</Data>
    </div>
  );
}
