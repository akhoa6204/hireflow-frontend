import { useState } from "react";
import { Chip, Section } from "../../components/erp";
import { useAction, useData } from "../../hooks/useRequests";
import { list } from "../../lib/format";
import { roleLabels } from "../../lib/labels";
import { api } from "../../services/http";
import type { Row } from "../../services/types";

type Person = { id: string; fullName: string; role: "HR_LEAD" | "RECRUITER" };

/** Who works on the job inside the lead's group. The lead edits it, others only read it. */
export function JobAssignments({ job, groupId, canEdit }: { job: Row; groupId: string | null; canEdit: boolean }) {
  const allocation = list(job.groups).find((group: Row) => group.active && (!groupId || group.groupId === groupId));
  const assigned: Person[] = list(allocation?.assignments).map((row: Row) => row.user);
  const members = useData(`/jobs/${job.id}/assignable-users`, canEdit && Boolean(allocation));
  const action = useAction();
  const [editing, setEditing] = useState(false);
  const [selected, setSelected] = useState<string[]>([]);
  if (!allocation) return null;

  function start() {
    setSelected(assigned.map((person) => person.id));
    setEditing(true);
  }

  async function save() {
    const result = await action.run(() => api(`/jobs/${job.id}/assignments`, "PUT", { userIds: selected }));
    if (result) setEditing(false);
  }

  return (
    <Section title="Người phụ trách trong nhóm" className="mt-6">
      <p className="m-0 mt-3 text-sm text-muted">
        Nhóm {allocation.group?.name} · chỉ tiêu {allocation.quota} người. Chỉ tiêu tính cho cả nhóm, chuyên viên được giao sẽ thấy vị trí trong mục Vị trí được giao.
      </p>
      {!editing ? (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          {assigned.length ? (
            assigned.map((person) => (
              <span key={person.id} className="inline-flex items-center gap-2 border border-line px-2.5 py-1 text-sm text-ink">
                {person.fullName}
                <span className="font-mono text-[10px] uppercase text-muted">{roleLabels[person.role]}</span>
              </span>
            ))
          ) : (
            <Chip tone="amber">Chưa giao cho ai</Chip>
          )}
          {canEdit && job.status !== "CLOSED" && (
            <button
              type="button"
              onClick={start}
              className="min-h-8 border border-solid border-accent bg-white px-3 text-sm font-semibold text-ink hover:bg-accent hover:text-white"
            >
              Giao lại
            </button>
          )}
        </div>
      ) : (
        <fieldset className="m-0 mt-3 border-0 p-0">
          <legend className="sr-only">Chọn người phụ trách</legend>
          <div className="grid gap-1 sm:grid-cols-2 lg:grid-cols-3">
            {list(members.data).map((person: Person) => (
              <label key={person.id} className="flex items-center gap-2 border border-line px-3 py-2 text-sm text-ink has-[:checked]:border-accent">
                <input
                  type="checkbox"
                  checked={selected.includes(person.id)}
                  onChange={(event) =>
                    setSelected((current) =>
                      event.target.checked ? [...current, person.id] : current.filter((id) => id !== person.id),
                    )
                  }
                />
                <span className="min-w-0 flex-1 truncate">{person.fullName}</span>
                <span className="font-mono text-[10px] uppercase text-muted">{roleLabels[person.role]}</span>
              </label>
            ))}
          </div>
          <div className="mt-3 flex gap-2">
            <button
              type="button"
              disabled={action.busy}
              onClick={() => void save()}
              className="min-h-9 border-0 bg-accent px-4 text-sm font-semibold text-white hover:bg-accent-hover disabled:opacity-60"
            >
              Lưu ({selected.length})
            </button>
            <button
              type="button"
              disabled={action.busy}
              onClick={() => setEditing(false)}
              className="min-h-9 border border-solid border-line bg-white px-4 text-sm font-semibold text-ink hover:bg-canvas"
            >
              Hủy
            </button>
          </div>
        </fieldset>
      )}
    </Section>
  );
}
