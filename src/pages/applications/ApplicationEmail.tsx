import { BrandLogo } from "../../components/branding/BrandLogo";
import { Button, Field, Panel, Select, Textarea } from "../../components/ui";
import { fmt, list, opt } from "../../lib/format";
import { displayLabel } from "../../lib/labels";
import type { Row } from "../../services/types";
import type { useApplicationDetail } from "./useApplicationDetail";

export function ApplicationEmail({ email, interviews, busy }: {
  email: ReturnType<typeof useApplicationDetail>["email"];
  interviews: Row[];
  busy: boolean;
}) {
  const {
    templateId,
    setTemplateId,
    interviewId,
    setInterviewId,
    templates,
    subject,
    setSubject,
    body,
    setBody,
    companyName,
    draftSchedule,
    previewTemplate,
    sendEmail,
  } = email;

  return (
    <Panel title="Gửi email">
      <div className="mb-4 grid items-end gap-3 sm:grid-cols-[1fr_1fr_auto]">
        <Select label="Mẫu email" required={false} value={templateId}
          options={opt(list(templates.data), "name")} onChange={setTemplateId} />
        <Select label="Lịch phỏng vấn (cho mẫu có lịch)" required={false} value={interviewId}
          options={interviews.map(interview => [interview.id, `${fmt(interview.startAt)} · ${displayLabel(interview.status)}`])}
          onChange={setInterviewId} />
        <Button type="button" variant="secondary" disabled={!templateId || busy}
          onClick={previewTemplate}>
          Điền mẫu
        </Button>
      </div>
      <form
        onSubmit={sendEmail}
        className="grid gap-4"
      >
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
        {body && <section aria-label="Bản xem trước email" className="overflow-hidden rounded-xl border border-line bg-surface">
          <div className="p-5 text-sm leading-relaxed">
            <p className="m-0 whitespace-pre-wrap wrap-break-word">{body}</p>
            {draftSchedule && <div className="mt-4">
              <p className="m-0 font-bold text-accent">Lịch phỏng vấn</p>
              <p className="my-2"><strong>{draftSchedule.details.date}</strong><br />{draftSchedule.details.time}
                {!draftSchedule.details.meetUrl && draftSchedule.details.location && <><br />{draftSchedule.details.location}</>}
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <a href={draftSchedule.details.calendarUrl} target="_blank" rel="noreferrer" className="text-[#1155cc] underline">Thêm vào Google Calendar</a>
                {draftSchedule.details.meetUrl && <a href={draftSchedule.details.meetUrl} target="_blank" rel="noreferrer" className="text-[#1155cc] underline">Mở Google Meet</a>}
              </div>
            </div>}
          </div>
          <div className="mx-5 mb-5 flex items-center gap-3 text-sm"><BrandLogo symbolOnly size={44} alt="" /><strong className="border-l-2 border-accent pl-3">{companyName}</strong></div>
        </section>}
        <Button disabled={busy}>Gửi email</Button>
      </form>
    </Panel>
  );
}
