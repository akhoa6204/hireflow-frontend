import { useCurrentUser } from "../../hooks/useCurrentUser";
import { useData, useAction } from "../../hooks/useRequests";
import { list, split, iso, form, opt } from "../../lib/format";
import { useState } from "react";
import {
  useParams
} from "react-router-dom";
import { api } from "../../services/http";
import type { Row } from "../../services/types";
import type { FormEvent } from "react";

type EmailSchedule = {
  date: string;
  time: string;
  location: string;
  calendarUrl: string;
  meetUrl?: string;
};

const pipelineActions: Record<string, string[]> = {
  SCREENING: ["INTERVIEW", "REJECTED", "WITHDRAWN"],
  INTERVIEW: ["EVALUATION", "REJECTED", "WITHDRAWN"],
  EVALUATION: ["OFFER", "REJECTED", "WITHDRAWN"],
  OFFER: ["HIRED", "REJECTED", "WITHDRAWN"],
};

export function useApplicationDetail() {
  const { id } = useParams(),
    u = useCurrentUser(),
    q = useData("/applications/" + id),
    users = useData("/users?limit=100", u.role === "HR_LEAD"),
    a = useAction(),
    [mode, setMode] = useState("ONLINE");

  const templates = useData("/templates");
  const [templateId, setTemplateId] = useState("");
  const [interviewId, setInterviewId] = useState("");
  const [draftSchedule, setDraftSchedule] = useState<{ interviewId: string; details: EmailSchedule }>();
  const [companyName, setCompanyName] = useState("HireFlow");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");

  function previewTemplate() {
    void a.run(async () => {
      const draft = await api(`/templates/${templateId}/preview`, "POST", {
        applicationId: id,
        ...(interviewId ? { interviewId } : {}),
      });
      setSubject(draft.subject);
      setBody(draft.body);
      setCompanyName(draft.companyName || "HireFlow");
      setDraftSchedule(
        draft.schedule && interviewId
          ? { interviewId, details: draft.schedule }
          : undefined,
      );
    });
  }

  function sendEmail(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (confirm("Gửi email thật cho ứng viên?"))
      void a.run(async () => {
        const r = await api(
          `/applications/${id}/emails`,
          "POST",
          {
            subject,
            body,
            ...(draftSchedule ? { interviewId: draftSchedule.interviewId } : {}),
            idempotencyKey: crypto.randomUUID(),
          },
        );
        if (r.status !== "SUCCEEDED")
          throw new Error(
            "Trạng thái gửi chưa xác định. Kiểm tra Gmail trước khi gửi lại.",
          );
        return r;
      });
  }

  function saveProfile(e: FormEvent<HTMLFormElement>) {
    const b = form(e);
    void a.run(() =>
      api(`/applications/${id}/profile`, "PATCH", {
        phone: b.phone,
        skills: split(b.skills),
        ...(b.level ? { level: b.level } : {}),
      }),
    );
  }

  function transferOwner(e: FormEvent<HTMLFormElement>) {
    const b = form(e);
    void a.run(() =>
      api(`/applications/${id}/owner`, "PUT", {
        recruiterId: b.uid,
      }),
    );
  }

  function reviewProposal(e: FormEvent<HTMLFormElement>, proposalId: string) {
    const b = form(e);
    void a.run(() =>
      api(`/proposals/${proposalId}/review`, "POST", {
        approve: b.decision === "approve",
        reason: b.reason,
        ...(b.consent
          ? { consentEvidence: b.consent }
          : {}),
      }),
    );
  }

  function scheduleInterview(e: FormEvent<HTMLFormElement>) {
    const b = form(e);
    void a.run(async () => {
      const result = await api(
        `/applications/${id}/interviews`,
        "POST",
        {
          startAt: iso(b.start),
          endAt: iso(b.end),
          timezone:
            Intl.DateTimeFormat().resolvedOptions().timeZone,
          mode,
          ...(mode === "OFFLINE"
            ? { location: b.location }
            : {}),
          interviewerEmails: split(b.emails),
        },
      );
      if (result.status === "ERROR")
        throw new Error(
          "Google Calendar chưa tạo được lịch; xem Interviews.",
        );
    });
  }

  const [pipelineDraft, setPipelineDraft] = useState({ key: "", value: "" });
  const application = q.data;
  const pipelineKey = application ? application.id + application.status : "";
  const target = pipelineDraft.key === pipelineKey ? pipelineDraft.value : "";
  const options = (pipelineActions[application?.status] ?? []).filter(
    (value) => value !== "HIRED" || u.role === "HR_LEAD",
  );
  const isProposal = target === "OFFER" || target === "REJECTED";

  function setTarget(value: string) {
    setPipelineDraft({ key: pipelineKey, value });
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    const entry = form(event);
    void a
      .run(() =>
        isProposal
          ? api(`/applications/${id}/proposals`, "POST", {
            proposedStatus: target,
            reason: entry.reason,
            potential: entry.potential === "on",
          })
          : api(`/applications/${id}/transition`, "POST", {
            to: target,
            ...(entry.reason ? { reason: entry.reason } : {}),
          }),
      )
      .then((result) => {
        if (result) setTarget("");
      });
  }

  const pipeline = { target, setTarget, options, isProposal, submit };

  function getPermissions(r: Row) {
    const isLead = u.role === "HR_LEAD";
    const edit = isLead || r.ownerId === u.id;
    const transferOptions = isLead
      ? opt(
        list(users.data).filter(
          (user) => user.status === "ACTIVE" && user.id !== r.ownerId,
        ),
      )
      : [];
    const hasPipelineActions = (pipelineActions[r.status] ?? []).some(
      (value) => value !== "HIRED" || isLead,
    );
    const latestAnswers = new Map<
      string,
      { label: string; values: string[] }
    >();
    // The API returns intake records newest first.
    for (const intake of list(r.intakes)) {
      for (const answer of list(intake.customAnswers)) {
        const label = String(answer.label ?? "").trim();
        const key = label.toLocaleLowerCase("vi");
        const values = list(answer.values);
        if (key && values.length && !latestAnswers.has(key)) {
          latestAnswers.set(key, { label, values });
        }
      }
    }
    return { isLead, edit, transferOptions, hasPipelineActions, latestAnswers };
  }

  const email = {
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
  };

  return { id, q, a, mode, setMode, saveProfile, transferOwner, reviewProposal, scheduleInterview, getPermissions, email, pipeline };
}
