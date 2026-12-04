import { Link } from "react-router-dom";
import {
  Button,
  Data,
  Dialog,
  Select
} from "../../components/ui";
import { list, opt } from "../../lib/format";

import type { useInboxMessages } from "./useInboxMessages";

export function InboxReplyDialog({ model }: { model: ReturnType<typeof useInboxMessages> }) {
  const {
    reply,
    action,
    application,
    templates,
    body,
    setBody,
    templateId,
    setTemplateId,
    interviewId,
    setInterviewId,
    needsInterview,
    interviewOptions,
    canFillTemplate,
    canReply,
    uncertain,
    sendReply,
    fillTemplate,
    closeReply,
  } = model;

  return (
    <Dialog
      open
      onClose={() => {
        if (!action.busy) closeReply();
      }}
      title="Trả lời hội thoại Gmail"
      actions={
        <Button
          type="button"
          variant="secondary"
          disabled={action.busy}
          onClick={closeReply}
        >
          Đóng
        </Button>
      }
    >

      <Data q={application}>
        {(record) =>
          !canReply ? (
            <p className="text-muted">
              Chỉ người phụ trách hồ sơ hoặc trưởng nhóm tuyển dụng được phép
              gửi.
            </p>
          ) : (
            <form
              className="grid gap-3"
              onSubmit={sendReply}
            >
              <p className="m-0">Đến: {record.candidate?.normalizedEmail}</p>
              <p className="m-0 text-sm text-muted">
                Hội thoại: {reply?.subject}
              </p>
              <Data q={templates}>
                {(items) => (
                  <div className="grid gap-2">
                    <Select
                      label="Mẫu trả lời"
                      required={false}
                      options={opt(list(items), "name")}
                      value={templateId}
                      onChange={setTemplateId}
                    />
                    {needsInterview && (
                      <Select
                        label="Lịch phỏng vấn"
                        required={false}
                        value={interviewId}
                        options={interviewOptions}
                        onChange={setInterviewId}
                      />
                    )}
                    {needsInterview && !interviewOptions.length && (
                      <p className="m-0 text-sm text-muted">
                        Hồ sơ chưa có lịch phỏng vấn.{" "}
                        <Link
                          to={`/applications/${record.id}`}
                          className="text-accent underline"
                        >
                          Mở hồ sơ ứng viên
                        </Link>
                        {record.status === "INTERVIEW"
                          ? " để đặt lịch."
                          : " và chuyển sang bước Phỏng vấn để đặt lịch."}
                      </p>
                    )}
                    {templateId && (
                      <Button
                        type="button"
                        variant="secondary"
                        disabled={!canFillTemplate}
                        onClick={fillTemplate}
                      >
                        Điền mẫu
                      </Button>
                    )}
                  </div>
                )}
              </Data>
              <label className="grid gap-1">
                Nội dung trả lời
                <textarea
                  name="body"
                  required
                  maxLength={10000}
                  value={body}
                  onChange={(event) => setBody(event.target.value)}
                  className="min-h-28 w-full resize-y rounded-md border border-line p-3"
                />
              </label>
              <Button disabled={action.busy || uncertain}>Gửi email</Button>
            </form>
          )
        }
      </Data>
    </Dialog>
  );
}
