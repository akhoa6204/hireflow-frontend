import { useId } from "react";
import { list } from "../../lib/format";
import { Button, Dialog, Field, Select } from "../../components/ui";
import { localDatetime } from "./interview-display";
import type { Row } from "../../services/types";
import type { FormEventHandler } from "react";
import type { useAction } from "../../hooks/useRequests";
import { InterviewerEmailsField } from "../../components/InterviewerEmailsField";

export function RescheduleInterviewDialog({
  reschedule,
  attendeesOnly,
  a,
  saveInterview,
  onClose,
}: {
  reschedule: Row | null;
  attendeesOnly: boolean;
  a: ReturnType<typeof useAction>;
  saveInterview: FormEventHandler<HTMLFormElement>;
  onClose: () => void;
}) {
  const formId = useId();
  return (
    <Dialog
      open={Boolean(reschedule)}
      onClose={onClose}
      title={attendeesOnly ? "Sửa người phỏng vấn" : "Đổi lịch phỏng vấn"}
      actions={
        <>
          <Button type="button" variant="secondary" onClick={onClose}>
            Đóng
          </Button>
          <Button type="submit" form={formId} disabled={a.busy}>
            {attendeesOnly ? "Lưu người phỏng vấn" : "Lưu và gửi lịch mới"}
          </Button>
        </>
      }
    >
      {reschedule && (
        <form
          id={formId}
          key={reschedule.id}
          className="grid gap-3"
          onSubmit={saveInterview}
        >
          {!attendeesOnly && (
            <>
              <Field
                label="Bắt đầu"
                name="startAt"
                type="datetime-local"
                defaultValue={localDatetime(reschedule.startAt)}
              />
              <Field
                label="Kết thúc"
                name="endAt"
                type="datetime-local"
                defaultValue={localDatetime(reschedule.endAt)}
              />
              <Select
                label="Hình thức"
                name="mode"
                defaultValue={reschedule.mode}
                options={[
                  ["ONLINE", "Trực tuyến"],
                  ["OFFLINE", "Tại văn phòng"],
                ]}
              />
              <Field
                label="Địa điểm (bắt buộc khi phỏng vấn tại văn phòng)"
                name="location"
                required={false}
                defaultValue={reschedule.location ?? ""}
              />
            </>
          )}
          <InterviewerEmailsField
            name="interviewers"
            initialEmails={list(reschedule.attendees)
              .filter((attendee) => attendee.type === "INTERVIEWER")
              .map((attendee) => attendee.email)}
          />
          <p className="text-sm text-muted">
            {attendeesOnly
              ? "Giữ nguyên thời gian và Google Meet. Google Calendar sẽ thông báo thay đổi người tham dự."
              : "Google Calendar sẽ gửi lịch mới tới những người tham dự."}
          </p>
        </form>
      )}
    </Dialog>
  );
}
