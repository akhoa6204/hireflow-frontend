import { Button, Dialog, Field, Select, Textarea } from "../../components/ui";
import { useId } from "react";
import { fmt, opt } from "../../lib/format";
import { displayLabel } from "../../lib/labels";
import type { useApplicationDetail } from "./useApplicationDetail";

export function ApplicationEmail({
  email,
  busy,
  onClose,
}: {
  email: ReturnType<typeof useApplicationDetail>["email"];
  busy: boolean;
  onClose: () => void;
}) {
  const {
    templateId,
    setTemplateId,
    interviewId,
    interviews,
    setInterviewId,
    emailTemplates,
    subject,
    setSubject,
    body,
    setBody,
    needsInterview,
    canPreviewTemplate,
    sendEmail,
  } = email;

  const formId = useId();
  const awaitingSchedule = needsInterview && !canPreviewTemplate;
  return (
    <Dialog
      open
      title="Tạo email"
      onClose={onClose}
      className="[width:min(100%_-_2rem,_44rem)]"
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
            disabled={
              busy || awaitingSchedule || !subject.trim() || !body.trim()
            }
          >
            Gửi email
          </Button>
        </>
      }
    >
      <div
        className={`mb-4 grid items-end gap-3 ${needsInterview ? "sm:grid-cols-2" : "grid-cols-1"}`}
      >
        <Select
          label="Mẫu email"
          disabled={busy}
          required={false}
          value={templateId}
          options={opt(emailTemplates, "name")}
          onChange={setTemplateId}
        />
        {needsInterview && (
          <Select
            label="Chọn lịch phỏng vấn"
            disabled={busy}
            required={false}
            value={interviewId}
            options={interviews.map((interview) => [
              interview.id,
              `${fmt(interview.startAt)} · ${displayLabel(interview.status)}`,
            ])}
            onChange={setInterviewId}
          />
        )}
      </div>
      {awaitingSchedule ? (
        <p className="text-sm text-muted">
          Chọn một lịch phỏng vấn để điền giờ và địa điểm vào mẫu.
        </p>
      ) : (
        <form id={formId} onSubmit={sendEmail} className="grid gap-4">
          <Field label="Tiêu đề email" value={subject} onChange={setSubject} />
          <label className="flex flex-col gap-[0.3rem] text-[0.875rem] font-[650] [&:has(input[type=checkbox])]:flex-row [&:has(input[type=checkbox])]:items-center">
            Nội dung
            <Textarea
              rows={4}
              required
              value={body}
              onChange={(e) => setBody(e.target.value)}
            />
          </label>
        </form>
      )}
    </Dialog>
  );
}
