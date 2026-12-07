import { useState } from "react";
import { useParams } from "react-router-dom";
import { useAction, useData } from "../../hooks/useRequests";
import { useCurrentUser } from "../../hooks/useCurrentUser";
import { form as readForm, list } from "../../lib/format";
import { api } from "../../services/http";
import type { Row } from "../../services/types";

import type { FormEvent } from "react";

export function useFormDetail() {
  const { id = "" } = useParams();
  const query = useData(`/forms/${encodeURIComponent(id)}`, !!id);
  const action = useAction();
  const [editingId, setEditingId] = useState<string>();
  const editing = Boolean(id) && editingId === id;
  const record: Row | undefined = query.data;
  const actor = useCurrentUser();
  const scope = actor.role === "ADMIN" ? record?.ownerGroupId : actor.groupId;
  const jobs = useData(actor.role === "ADMIN"
    ? `/jobs?status=OPEN&groupId=${encodeURIComponent(scope ?? "")}&limit=100`
    : "/jobs?status=OPEN&assigned=true&limit=100", editing && Boolean(scope));
  const saveAction = useAction();
  const questions = useData(`/forms/${encodeURIComponent(id)}/questions`, editing && Boolean(id));
  const [jobQuestion, setJobQuestion] = useState("");
  const questionRows = list(questions.data);
  const jobQuestions = questionRows.filter(
    (question) => list(question.options).length > 0,
  );
  const jobValues: [string, string][] = list(
    jobQuestions.find((question) => question.id === jobQuestion)?.options,
  ).map((value) => [value, value]);
  const questionOptions = (type: string): [string, string][] =>
    questionRows
      .filter((question) => question.type === type)
      .map((question) => [question.id, question.title]);
  const [keys, setKeys] = useState<string[]>([]);
  const [custom, setCustom] = useState<{ key: string; label: string; questionId: string }[]>([]);
  const customQuestions: [string, string][] = questionRows
    .filter((question) => question.customSupported)
    .map((question) => [question.id, question.title]);
  const options: [string, string][] = list(jobs.data).flatMap((job) =>
    list(job.groups)
      .filter((group) => group.active && group.groupId === scope)
      .map(
        (group) => [group.id, `${job.code} · ${job.title}`] as [string, string],
      ),
  );

  function saveMapping(event: FormEvent<HTMLFormElement>) {
    const fields = readForm(event);
    if (!record) return;
    void saveAction.run(async () => {
      await api(`/forms/${record.id}`, "PATCH", {
        fieldMapping: {
          ...Object.fromEntries(
            ["fullName", "email", "cv", "phone", "job"]
              .filter((key) => fields[key])
              .map((key) => [key, fields[key]]),
          ),
          custom: custom.map(({ key }) => ({
            label: fields[`custom-label-${key}`],
            questionId: fields[`custom-question-${key}`],
          })),
        },
        jobMappings: keys.map((key) => ({
          optionValue:
            record.mode === "SINGLE_JOB"
              ? "__SINGLE__"
              : fields[`option-${key}`],
          jobGroupId: fields[`allocation-${key}`],
        })),
      });
      setEditingId((current) => current === id ? undefined : current);
    });
  }

  function toggleEditing() {
    if (editing) {
      setEditingId((current) => current === id ? undefined : current);
      return;
    }
    if (!record) return;
    setJobQuestion(record.fieldMapping?.job ?? "");
    setKeys(list(record.mappings).map((mapping) => mapping.id));
    setCustom(list(record.fieldMapping?.custom).map((field) => ({
      key: crypto.randomUUID(),
      label: String(field.label),
      questionId: String(field.questionId),
    })));

    setEditingId(id);
  }

  function addCustom() {
    setCustom((current) => [...current, { key: crypto.randomUUID(), label: "", questionId: "" }]);
  }

  function removeCustom(key: string) {
    setCustom((current) => current.filter((item) => item.key !== key));
  }

  function addMapping() {
    setKeys((current) => [...current, crypto.randomUUID()]);
  }

  function removeMapping(key: string) {
    setKeys((current) => current.filter((item) => item !== key));
  }

  function sync() {
    if (record) void action.run(() => api(`/forms/${record.id}/sync`, "POST"));
  }

  function copyLink() {
    if (record?.responseUrl) void action.run(() => navigator.clipboard.writeText(record.responseUrl));
  }

  return {
    query, action, saveAction, editing, toggleEditing, sync, copyLink,
    connected: record?.status === "CONNECTED" && record.canManage !== false,
    mappings: list(record?.mappings), customFields: list(record?.fieldMapping?.custom),
    questions, jobQuestion, setJobQuestion, jobQuestions, questionOptions, jobValues,
    keys, options, custom, customQuestions, saveMapping,
    addCustom, removeCustom, addMapping, removeMapping,
  };
}
