import { templateNeedsInterview } from "../../lib/email-template";
import { useCurrentUser } from "../../hooks/useCurrentUser";
import { useData, useAction } from "../../hooks/useRequests";
import { list, split, splitEmails, iso, form, opt } from "../../lib/format";
import { useState } from "react";
import { useParams } from "react-router-dom";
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

  const templates = useData("/templates", u.role !== "ADMIN");
  const [templateId, setTemplateId] = useState("");
  const [interviewId, setInterviewId] = useState("");
  const [renderedSchedule, setDraftSchedule] = useState<{
    interviewId: string;
    details: EmailSchedule;
  }>();
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");

  const status = q.data?.status;
  const closed = status === "REJECTED" || status === "WITHDRAWN";
  const interviews = list(q.data?.interviews).filter(
    (interview) => interview.status === "SCHEDULED",
  );
  const draftSchedule =
    !closed &&
    interviews.some(
      (interview) => interview.id === renderedSchedule?.interviewId,
    )
      ? renderedSchedule
      : undefined;
  const emailTemplates = list(templates.data).filter(
    (template) =>
      !templateNeedsInterview(template) || (!closed && interviews.length > 0),
  );
  const selectedTemplate = emailTemplates.find(
    (template) => template.id === templateId,
  );
  const needsInterview = templateNeedsInterview(selectedTemplate);
  const hasSelectedInterview = interviews.some(
    (interview) => interview.id === interviewId,
  );
  const canPreviewTemplate =
    Boolean(selectedTemplate) && (!needsInterview || hasSelectedInterview);

  function applyTemplate(nextTemplateId: string, nextInterviewId: string) {
    if (a.busy) return;
    const template = emailTemplates.find((item) => item.id === nextTemplateId);
    if (nextTemplateId && !template) return;
    const requiresSchedule = templateNeedsInterview(template);
    const ready = template && (!requiresSchedule || nextInterviewId);
    if (!ready) {
      setTemplateId(nextTemplateId);
      setInterviewId(nextInterviewId);
      if (!nextTemplateId) setDraftSchedule(undefined);
      return;
    }

    void a.run(async () => {
      const draft = await api(`/templates/${nextTemplateId}/preview`, "POST", {
        applicationId: id,
        ...(requiresSchedule ? { interviewId: nextInterviewId } : {}),
      });
      setTemplateId(nextTemplateId);
      setInterviewId(nextInterviewId);
      setSubject(draft.subject);
      setBody(draft.body);
      setDraftSchedule(
        draft.schedule && nextInterviewId
          ? { interviewId: nextInterviewId, details: draft.schedule }
          : undefined,
      );
    });
  }

  function sendEmail(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (
      a.busy ||
      (needsInterview && !canPreviewTemplate) ||
      !subject.trim() ||
      !body.trim()
    )
      return;
    if (confirm("Gửi email thật cho ứng viên?"))
      void a.run(async () => {
        const r = await api(`/applications/${id}/emails`, "POST", {
          subject,
          body,
          ...(draftSchedule ? { interviewId: draftSchedule.interviewId } : {}),
          idempotencyKey: crypto.randomUUID(),
        });
        if (r.status !== "SUCCEEDED")
          throw new Error(
            "Trạng thái gửi chưa xác định. Kiểm tra Gmail trước khi gửi lại.",
          );
        return r;
      });
  }

  const application = q.data;
  const profileBaseline = {
    phone: String(application?.candidate?.phone ?? ""),
    skills: list(application?.skills).join(","),
    level: String(application?.level ?? ""),
  };
  const [profileDraft, setProfileDraft] = useState<
    Partial<typeof profileBaseline>
  >({});
  const [ownerDraft, setOwnerDraft] = useState("");
  const profile = { ...profileBaseline, ...profileDraft };
  const profileChanged = (
    Object.keys(profile) as (keyof typeof profile)[]
  ).some((key) => profile[key] !== profileBaseline[key]);

  function updateProfile(field: keyof typeof profile, value: string) {
    setProfileDraft((draft) =>
      draft[field] === value ? draft : { ...draft, [field]: value },
    );
  }

  async function addNote(note: string) {
    if (a.busy || !note.trim()) return false;
    const result = await a.run(() =>
      api(`/applications/${id}/notes`, "POST", { note: note.trim() }),
    );
    return Boolean(result);
  }

  function reviewProposal(e: FormEvent<HTMLFormElement>, proposalId: string) {
    const b = form(e);
    void a.run(() =>
      api(`/proposals/${proposalId}/review`, "POST", {
        approve: b.decision === "approve",
        reason: b.reason,
        ...(b.consent ? { consentEvidence: b.consent } : {}),
      }),
    );
  }

  function scheduleInterview(e: FormEvent<HTMLFormElement>) {
    const b = form(e);
    return a.run(async () => {
      const interviewerEmails = splitEmails(b.emails);
      const result = await api(`/applications/${id}/interviews`, "POST", {
        startAt: iso(b.start),
        endAt: iso(b.end),
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        mode,
        ...(mode === "OFFLINE" ? { location: b.location } : {}),
        interviewerEmails,
        ...(b.templateId ? { templateId: b.templateId } : {}),
        invitationSubject: b.invitationSubject,
        invitationBody: b.invitationBody,
      });
      if (result.status !== "SCHEDULED")
        throw new Error(
          "Google Calendar chưa xác nhận tạo lịch. Kiểm tra mục Lịch phỏng vấn trước khi thử lại.",
        );
      return true;
    });
  }

  const [pipelineDraft, setPipelineDraft] = useState({ key: "", value: "", note: "" });
  const pipelineKey = application ? application.id + application.status : "";
  const target = pipelineDraft.key === pipelineKey ? pipelineDraft.value : "";
  const transitionNote = target ? pipelineDraft.note : "";
  const options = (pipelineActions[application?.status] ?? []).filter(
    (value) => value !== "HIRED" || u.role === "HR_LEAD",
  );
  const isProposal = target === "OFFER";

  function setTarget(value: string) {
    setPipelineDraft({ key: pipelineKey, value, note: value ? transitionNote : "" });
  }

  function setTransitionNote(note: string) {
    setPipelineDraft({ key: pipelineKey, value: target, note });
  }

  const dirty = profileChanged || Boolean(ownerDraft || target);

  function saveChanges() {
    if (a.busy || !dirty || !application) return;
    const permissions = getPermissions(application);
    if (
      !permissions.edit ||
      (target && !options.includes(target)) ||
      (ownerDraft &&
        !permissions.transferOptions.some(([id]) => id === ownerDraft))
    )
      return;

    void a.run(async () => {
      try {
        if (profileChanged) {
          await api(`/applications/${id}/profile`, "PATCH", {
            phone: profile.phone,
            skills: split(profile.skills),
            level: profile.level.trim() || null,
          });
          setProfileDraft({});
        }
        if (target) {
          const reason = transitionNote.trim() || undefined;
          await (isProposal
            ? api(`/applications/${id}/proposals`, "POST", {
                proposedStatus: target,
                reason,
              })
            : api(`/applications/${id}/transition`, "POST", { to: target, reason }));
          setTarget("");
        }
        if (ownerDraft) {
          await api(`/applications/${id}/owner`, "PUT", {
            recruiterId: ownerDraft,
          });
          setOwnerDraft("");
        }
      } catch (error) {
        await q.refetch();
        throw error;
      }
    });
  }

  const pipeline = { target, setTarget, options, isProposal, transitionNote, setTransitionNote };

  function getPermissions(r: Row) {
    const isLead = u.role === "HR_LEAD";
    const edit = isLead || r.ownerId === u.id;
    const showRecruitmentActions =
      r.status !== "WITHDRAWN" && r.status !== "REJECTED";
    const transferOptions =
      isLead && showRecruitmentActions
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
    return {
      isLead,
      edit,
      transferOptions,
      hasPipelineActions,
      latestAnswers,
      showRecruitmentActions,
    };
  }

  const email = {
    templateId: selectedTemplate?.id ?? "",
    emailTemplates,
    setTemplateId: (value: string) =>
      applyTemplate(value, interviews.length === 1 ? interviews[0].id : ""),
    interviews,
    interviewId: hasSelectedInterview ? interviewId : "",
    setInterviewId: (value: string) => applyTemplate(templateId, value),
    templates,
    subject,
    setSubject,
    body,
    setBody,
    needsInterview,
    canPreviewTemplate,
    sendEmail,
  };

  return {
    id,
    q,
    a,
    mode,
    setMode,
    reviewProposal,
    scheduleInterview,
    getPermissions,
    email,
    pipeline,
    profile,
    updateProfile,
    ownerDraft,
    setOwnerDraft,
    dirty,
    saveChanges,
    addNote,
    groupId: u.groupId,
    readOnly: u.role === "ADMIN",
  };
}
