import { Button, Dialog, Field, Select, Textarea } from "../../components/ui";
import { useId, useState } from "react";
import type { FormEventHandler } from "react";
import type { Row } from "../../services/types";
import { InterviewerEmailsField } from "../../components/InterviewerEmailsField";

export function CandidateInterviewForm({
  mode,
  setMode,
  busy,
  scheduleInterview,
  templates,
  onClose,
}: {
  onClose: () => void;
  mode: string;
  setMode: (mode: string) => void;
  busy: boolean;
  scheduleInterview: FormEventHandler<HTMLFormElement>;
  templates: Row[];
}) {
  const formId = useId();
  const [templateId, setTemplateId] = useState("");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  function selectTemplate(id: string) {
    setTemplateId(id);
    const selected = templates.find((item) => item.id === id);
    setSubject(selected?.subject ?? "");
    setBody(selected?.body ?? "");
  }
  return (
    <Dialog
      open
      title="Đặt lịch và gửi lời mời phỏng vấn"
      onClose={onClose}
      size="wide"
      actions={
        <>
          <Button
            type="button"
            variant="secondary"
            disabled={busy}
            onClick={onClose}
          >
            Đóng
          </Button>
          <Button
            type="submit"
            form={formId}
            disabled={busy || !subject.trim() || !body.trim()}
          >
            Tạo lịch và gửi lời mời
          </Button>
        </>
      }
    >
      <form
        id={formId}
        className="grid grid-cols-1 items-end gap-4 min-[480px]:grid-cols-2 min-[800px]:grid-cols-4"
        onSubmit={scheduleInterview}
      >
        <Select
          label="Mẫu lời mời"
          required={false}
          value={templateId}
          onChange={selectTemplate}
          options={templates.map((item) => [item.id, item.name])}
        />
        <input type="hidden" name="templateId" value={templateId} />
        <Field label="Bắt đầu" name="start" type="datetime-local" />
        <Field label="Kết thúc" name="end" type="datetime-local" />
        <Select
          label="Hình thức"
          value={mode}
          onChange={setMode}
          options={[
            ["ONLINE", "Google Meet"],
            ["OFFLINE", "Tại văn phòng"],
          ]}
        />
        {mode === "OFFLINE" && (
          <div className="col-span-full">
            <Field label="Địa điểm" name="location" />
          </div>
        )}
        <InterviewerEmailsField name="emails" />
        <div className="col-span-full">
          <Field
            label="Tiêu đề lời mời"
            name="invitationSubject"
            value={subject}
            onChange={setSubject}
            maxLength={300}
          />
        </div>
        <label className="col-span-full grid gap-1 text-sm font-semibold">
          Nội dung lời mời
          <Textarea
            name="invitationBody"
            rows={6}
            maxLength={10000}
            required
            value={body}
            onChange={(event) => setBody(event.target.value)}
          />
        </label>
        <div className="col-span-full text-sm text-muted">
          <p className="m-0">
            Bạn có thể dùng các biến sau trong tiêu đề và nội dung:
          </p>
          <ul className="my-2 grid gap-x-6 gap-y-1 sm:grid-cols-2">
            <li>
              <code>{"{{candidateName}}"}</code>: tên ứng viên
            </li>
            <li>
              <code>{"{{jobTitle}}"}</code>: vị trí ứng tuyển
            </li>
            <li>
              <code>{"{{companyName}}"}</code>: tên công ty
            </li>
            <li>
              <code>{"{{recruiterName}}"}</code>: tên người tuyển dụng
            </li>
            <li>
              <code>{"{{interviewTime}}"}</code>: thời gian bắt đầu phỏng vấn
            </li>
            <li>
              <code>{"{{interviewLocation}}"}</code>: địa điểm hoặc thông tin
              Google Meet
            </li>
          </ul>
          <p className="m-0">
            Với lịch online, đường dẫn Google Meet thật nằm trong thông tin sự
            kiện Calendar.
          </p>
        </div>
      </form>
    </Dialog>
  );
}
