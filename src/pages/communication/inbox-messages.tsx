import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Button, Data, Dialog, Msg, Panel, Pill, Select, Pagination } from "../../components/ui";
import { useAction, useData, usePagedData } from "../../hooks/useRequests";
import { useCurrentUser } from "../../hooks/useCurrentUser";
import { fmt, form, list, opt } from "../../lib/format";
import { api } from "../../services/http";
import type { Row } from "../../services/types";
import { AttachmentActions } from "./attachment-actions";

function ReplyDialog({ message, onClose }: { message: Row; onClose: () => void }) {
  const application = useData(`/applications/${message.applicationId}`);
  const templates = useData("/templates");
  const actor = useCurrentUser();
  const action = useAction();
  const [key] = useState(() => crypto.randomUUID());
  const [uncertain, setUncertain] = useState(false);
  const [templateId, setTemplateId] = useState("");
  const [interviewId, setInterviewId] = useState("");
  const [body, setBody] = useState("");
  const selectedTemplate = list(templates.data).find(item => item.id === templateId);
  const needsInterview = /\{\{(?:interviewTime|interviewLocation|meetingLink)\}\}/.test(
    `${selectedTemplate?.subject ?? ""}\n${selectedTemplate?.body ?? ""}`,
  );
  return <Dialog open onClose={() => { if (!action.busy) onClose(); }} title="Trả lời hội thoại Gmail"
    actions={<Button type="button" variant="secondary" disabled={action.busy} onClick={onClose}>Đóng</Button>}>
    <Msg a={action} />
    <Data q={application}>{record => (
      actor.role !== "HR_LEAD" && record.ownerId !== actor.id
        ? <p className="text-muted">Chỉ người phụ trách hồ sơ hoặc trưởng nhóm tuyển dụng được phép gửi.</p>
        : <form className="grid gap-3" onSubmit={event => {
          form(event);
          void action.run(async () => {
            const result = await api(`/applications/${record.id}/emails`, "POST", {
              subject: `Re: ${String(message.subject ?? "").replace(/^Re:\s*/i, "").replace(/[\r\n]/g, "").slice(0, 290) || "HireFlow"}`,
              body, replyToMessageId: message.id, idempotencyKey: key,
            });
            if (result.status !== "SUCCEEDED") {
              setUncertain(true);
              throw new Error(`Chưa xác nhận gửi thư. Kiểm tra Gmail trước khi thử lại. Mã: ${result.operationId}`);
            }
            onClose();
          });
        }}>
          <p className="m-0">Đến: {record.candidate?.normalizedEmail}</p>
          <p className="m-0 text-sm text-muted">Hội thoại: {message.subject}</p>
          <Data q={templates}>{items => (
            <div className="grid gap-2">
              <Select label="Mẫu trả lời" required={false} options={opt(list(items), "name")}
                value={templateId} onChange={setTemplateId} />
              {needsInterview && <Select label="Lịch phỏng vấn" required={false} value={interviewId}
                options={list(record.interviews).filter(interview => interview.status === "SCHEDULED")
                  .map(interview => [interview.id, fmt(interview.startAt)])}
                onChange={setInterviewId} />}
              {needsInterview && !list(record.interviews).some(interview => interview.status === "SCHEDULED") && (
                <p className="m-0 text-sm text-muted">
                  Hồ sơ chưa có lịch phỏng vấn. <Link to={`/applications/${record.id}`}
                    className="text-accent underline">Mở hồ sơ ứng viên</Link>
                  {record.status === "INTERVIEW" ? " để đặt lịch." : " và chuyển sang bước Phỏng vấn để đặt lịch."}
                </p>
              )}
              {templateId && <Button type="button" variant="secondary" disabled={action.busy ||
                (needsInterview && !list(record.interviews).some(interview => interview.id === interviewId && interview.status === "SCHEDULED"))}
                onClick={() => {
                  if (body.trim() && !confirm("Thay nội dung đang soạn bằng mẫu đã chọn?")) return;
                  void action.run(async () => {
                    const draft = await api(`/templates/${templateId}/preview`, "POST", {
                      applicationId: record.id, ...(needsInterview ? { interviewId } : {}),
                    });
                    setBody(draft.body);
                  });
                }}>Điền mẫu</Button>}
            </div>
          )}</Data>
          <label className="grid gap-1">Nội dung trả lời<textarea name="body" required maxLength={10000}
            value={body} onChange={event => setBody(event.target.value)}
            className="min-h-28 w-full resize-y rounded-md border border-line p-3" /></label>
          <Button disabled={action.busy || uncertain}>Gửi email</Button>
        </form>
    )}</Data>
  </Dialog>;
}

export function InboxMessages() {
  const [params, setParams] = useSearchParams();
  const selectedId = params.get("message") ?? "";
  function setSelectedId(id: string) {
    setParams(id ? { tab: "mail", message: id } : { tab: "mail" }, { replace: true });
  }
  const [reply, setReply] = useState<Row | null>(null);
  const { result: messages, page, pages, setPage } = usePagedData("/inbox/messages", {}, true, 30_000);
  const detail = useData(`/inbox/messages/${encodeURIComponent(selectedId)}`, Boolean(selectedId), 30_000);
  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(14rem,1fr)_minmax(0,2fr)]">
      <Panel title="Thư cá nhân">
        <Data q={messages}>{data => {
          const rows = list(data.data);
          return rows.length ? (
            <ul className="m-0 grid list-none gap-2 p-0">
              {rows.map(message => (
                <li key={message.id}>
                  <Button type="button" className="w-full text-left"
                    variant={selectedId === message.id ? "primary" : "secondary"}
                    aria-pressed={selectedId === message.id} onClick={() => setSelectedId(message.id)}>
                    <span className="block">{message.subject || "(Không tiêu đề)"}</span>
                    <small className="block font-normal">{message.sender} · {fmt(message.receivedAt)}</small>
                  </Button>
                </li>
              ))}
            </ul>
          ) : <p className="text-muted">Chưa có thư đồng bộ.</p>;
        }}</Data>
        {pages > 1 && <div className="mt-4"><Pagination page={page} pages={pages} onChange={next => {
          setSelectedId("");
          setPage(next);
        }} /></div>}
      </Panel>
      <Panel title="Hội thoại">
        {selectedId ? <Data q={detail}>{data => (
          <ol className="m-0 grid list-none gap-4 p-0">
            {list(data.thread).map(message => (
              <li key={message.id} className="border-b border-line pb-3">
                <h3 className="m-0 text-base">{message.subject || "(Không tiêu đề)"}</h3>
                <p className="text-sm text-muted">{message.sender} · {fmt(message.receivedAt)}</p>
                <Pill v={message.classification} />
                <p className="whitespace-pre-wrap wrap-anywhere">{message.body || "Không có nội dung dạng văn bản."}</p>
                {list(message.attachmentMetadata).map((attachment, index) => (
                  <div className="mb-2 text-sm text-muted" key={index}>
                    {attachment.filename}
                    {data.attachmentAccess && <AttachmentActions messageId={message.id} filename={attachment.filename} index={index} />}
                  </div>
                ))}
                {message.applicationId && (
                  <div className="flex items-center gap-3">
                    <Link className="text-accent-hover underline" to={`/applications/${message.applicationId}`}>Hồ sơ liên quan</Link>
                    <Button type="button" variant="secondary" onClick={() => setReply(message)}>Trả lời</Button>
                  </div>
                )}
              </li>
            ))}
          </ol>
        )}</Data> : <p className="text-muted">Chọn một thư để xem hội thoại.</p>}
      </Panel>
      {reply && <ReplyDialog key={reply.id} message={reply} onClose={() => setReply(null)} />}
    </div>
  );
}
