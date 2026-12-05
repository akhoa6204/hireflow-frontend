import { templateNeedsInterview } from "../../lib/email-template";
import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useAction, useData, usePagedData } from "../../hooks/useRequests";
import { useCurrentUser } from "../../hooks/useCurrentUser";
import { fmt, form, list } from "../../lib/format";
import { api } from "../../services/http";
import type { Row } from "../../services/types";

import type { FormEvent } from "react";

export function useInboxMessages() {
  const [params, setParams] = useSearchParams();
  const selectedId = params.get("message") ?? "";
  function setSelectedId(id: string) {
    setParams(id ? { tab: "mail", message: id } : { tab: "mail" }, {
      replace: true,
    });
  }
  const [reply, setReply] = useState<Row | null>(null);
  const {
    result: messages,
    page,
    pages,
    setPage,
  } = usePagedData("/inbox/messages", {}, true, 30_000);
  const detail = useData(
    `/inbox/messages/${encodeURIComponent(selectedId)}`,
    Boolean(selectedId),
    30_000,
  );
  const application = useData(
    `/applications/${reply?.applicationId ?? ""}`,
    Boolean(reply),
  );
  const templates = useData("/templates", Boolean(reply));
  const actor = useCurrentUser();
  const action = useAction();
  const [key, setKey] = useState("");
  const [uncertain, setUncertain] = useState(false);
  const [templateId, setTemplateId] = useState("");
  const [interviewId, setInterviewId] = useState("");
  const [body, setBody] = useState("");
  const selectedTemplate = list(templates.data).find(
    (item) => item.id === templateId,
  );
  const needsInterview = templateNeedsInterview(selectedTemplate);

  function sendReply(event: FormEvent<HTMLFormElement>) {
    form(event);
    const record = application.data;
    if (!reply || !record || action.busy || (needsInterview && !interviewId))
      return;
    void action.run(async () => {
      const result = await api(`/applications/${record.id}/emails`, "POST", {
        subject: `Re: ${
          String(reply.subject ?? "")
            .replace(/^Re:\s*/i, "")
            .replace(/[\r\n]/g, "")
            .slice(0, 290) || "HireFlow"
        }`,
        body,
        replyToMessageId: reply.id,
        idempotencyKey: key,
      });
      if (result.status !== "SUCCEEDED") {
        setUncertain(true);
        throw new Error(
          `Chưa xác nhận gửi thư. Kiểm tra Gmail trước khi thử lại. Mã: ${result.operationId}`,
        );
      }
      closeReply();
    });
  }

  function applyTemplate(nextTemplateId: string, nextInterviewId: string) {
    const record = application.data;
    if (!record || action.busy) return;
    const template = list(templates.data).find(
      (item) => item.id === nextTemplateId,
    );
    const requiresSchedule = templateNeedsInterview(template);
    const ready = template && (!requiresSchedule || nextInterviewId);
    if (!ready) {
      setTemplateId(nextTemplateId);
      setInterviewId(nextInterviewId);
      return;
    }

    void action.run(async () => {
      const draft = await api(`/templates/${nextTemplateId}/preview`, "POST", {
        applicationId: record.id,
        ...(requiresSchedule ? { interviewId: nextInterviewId } : {}),
      });
      setTemplateId(nextTemplateId);
      setInterviewId(nextInterviewId);
      setBody(draft.body);
    });
  }

  function openReply(message: Row) {
    setKey(crypto.randomUUID());
    setUncertain(false);
    setTemplateId("");
    setInterviewId("");
    setBody("");
    setReply(message);
  }

  function closeReply() {
    setReply(null);
  }

  function changePage(next: number) {
    setSelectedId("");
    setPage(next);
  }

  const interviewOptions = list(application.data?.interviews)
    .filter((interview) => interview.status === "SCHEDULED")
    .map((interview): [string, string] => [
      interview.id,
      fmt(interview.startAt),
    ]);

  return {
    messages,
    selectedId,
    setSelectedId,
    page,
    pages,
    changePage,
    detail,
    reply,
    openReply,
    closeReply,
    action,
    application,
    templates,
    body,
    setBody,
    templateId,
    interviewId,
    needsInterview,
    interviewOptions,
    setTemplateId: (value: string) => applyTemplate(value, ""),
    setInterviewId: (value: string) => applyTemplate(templateId, value),
    canReply:
      actor.role === "HR_LEAD" || application.data?.ownerId === actor.id,
    uncertain,
    sendReply,
  };
}
