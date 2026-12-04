import { list } from "../../lib/format";
import type { FormEvent } from "react";
import { form, iso, split } from "../../lib/format";
import { displayLabel } from "../../lib/labels";
import { api } from "../../services/http";
import type { Row } from "../../services/types";
import { useCurrentUser } from "../../hooks/useCurrentUser";
import { useData, useAction } from "../../hooks/useRequests";
import { useState } from "react";
import { useParams } from "react-router-dom";

type AvailableGroup = { id: string; name: string };

export function useJobDetail() {
  const { id } = useParams(),
    u = useCurrentUser(),
    q = useData("/jobs/" + id),
    a = useAction();
  const [editingGroupId, setEditingGroupId] = useState<string | null>(null);

  const job = q.data;
  const own = job?.ownerId === u.id;
  const canAllocate = Boolean(job) && job.status !== "ARCHIVED" && (own || u.role === "ADMIN");

  const options = useData(`/jobs/${id}/available-groups`, Boolean(id) && canAllocate);
  const [selectedId, setSelectedId] = useState("");
  const [quickOpen, setQuickOpen] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [dialogSearch, setDialogSearch] = useState("");
  const [quota, setQuota] = useState("");
  const groups: AvailableGroup[] = list(options.data);
  const selected = groups.find((group) => group.id === selectedId);
  const matches = (value: string) => {
    const term = value.trim().toLocaleLowerCase("vi");
    return groups.filter((group) =>
      group.name.toLocaleLowerCase("vi").includes(term),
    );
  };
  const choose = (group: AvailableGroup) => {
    setSelectedId(group.id);
    setQuickOpen(false);
    setDialogOpen(false);
  };

  function addGroup(event: FormEvent<HTMLFormElement>) {
    const values = form(event);
    if (!selected) return;
    void a.run(async () => {
      await api(`/jobs/${id}/groups/${selected.id}`, "PUT", {
        quota: Number(values.quota),
        addOnly: true,
      });
      setSelectedId("");
      setQuota("");
    });
  }

  function updateJob(event: FormEvent<HTMLFormElement>) {
    const fields = form(event);
    void a.run(() =>
      api(`/jobs/${id}`, "PATCH", {
        title: fields.title,
        department: fields.department,
        level: fields.level,
        description: fields.description,
        skills: split(fields.skills),
        headcount: Number(fields.headcount),
        ...(fields.deadline ? { deadline: iso(fields.deadline) } : {}),
      }),
    );
  }

  function transitionJob(status: string) {
    if (confirm(`Chuyển vị trí sang trạng thái “${displayLabel(status)}”?`)) {
      void a.run(() => api(`/jobs/${id}/transition`, "POST", { to: status }));
    }
  }

  function duplicateJob() {
    void a.run(() => api(`/jobs/${id}/duplicate`, "POST"));
  }

  function saveQuota(event: FormEvent<HTMLFormElement>, group: Row) {
    const { quota } = form(event);
    const value = Number(quota);
    if (value === group.quota) {
      setEditingGroupId(null);
      return;
    }

    void a.run(async () => {
      await api(`/jobs/${id}/groups/${group.groupId}`, "PUT", { quota: value });
      setEditingGroupId(null);
    });
  }

  function removeGroup(groupId: string) {
    if (confirm("Gỡ nhóm khỏi vị trí này?")) {
      void a.run(() => api(`/jobs/${id}/groups/${groupId}`, "DELETE"));
    }
  }

  return {
    id,
    own,
    canAllocate,
    q,
    a,
    editingGroupId,
    setEditingGroupId,
    updateJob,
    transitionJob,
    duplicateJob,
    saveQuota,
    removeGroup,
    allocation: { options, selected, quickOpen, setQuickOpen, dialogOpen, setDialogOpen, search, setSearch, dialogSearch, setDialogSearch, quota, setQuota, groups, matches, choose, addGroup },
  };
}
