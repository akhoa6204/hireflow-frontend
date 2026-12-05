import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { JobGroupAllocation, type Change } from "./JobGroupAllocation";
import { JobDescription } from "./JobDescription";
import { JobFields } from "./JobFields";
import { useJobDetail } from "./useJobDetail";
import { WorkspaceIcon } from "../../components/layout/WorkspaceIcon";
import { Data, Panel } from "../../components/ui";
import { iso, list, split } from "../../lib/format";
import { displayLabel } from "../../lib/labels";
import { api } from "../../services/http";
import type { Row } from "../../services/types";

type Model = ReturnType<typeof useJobDetail>;

const jobTransitions: Record<string, string[]> = {
  DRAFT: ["OPEN"],
  OPEN: ["ON_HOLD", "CLOSED"],
  ON_HOLD: ["OPEN", "CLOSED"],
  CLOSED: ["OPEN"],
};

function HeaderAction({
  label,
  icon,
  ...props
}: {
  label: string;
  icon: "save" | "add" | "logout";
  disabled?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className="inline-grid size-9 place-items-center rounded-md border border-slate-300 bg-slate-100 p-0 text-slate-800 hover:bg-slate-200 focus-visible:outline-2 focus-visible:outline-accent disabled:opacity-40"
      {...props}
    >
      <WorkspaceIcon name={icon} />
    </button>
  );
}

function JobEditor({ job, model }: { job?: Row; model: Model }) {
  const navigate = useNavigate();
  const fields = useRef<HTMLFormElement>(null);
  const savedId = useRef<string | undefined>(job?.id);
  const savedValues = useRef<string>();
  const [changed, setChanged] = useState(false);
  const [changes, setChanges] = useState<Record<string, Change>>({});
  const {
    a,
    canAllocate,
    canCreate,
    own,
    allocation,
    transitionJob,
    duplicateJob,
  } = model;
  const creating = !job;
  const editable = creating || own;
  const dirty = creating || changed || Object.keys(changes).length > 0;
  const validGroups = Object.values(changes).every(
    ({ kind, groupId, quota }) =>
      kind === "remove" ||
      (groupId && Number.isSafeInteger(Number(quota)) && Number(quota) > 0),
  );

  function save() {
    if (
      a.busy ||
      !validGroups ||
      (editable && !fields.current?.reportValidity())
    )
      return;
    const values = Object.fromEntries(
      new FormData(fields.current ?? undefined),
    ) as Record<string, string>;
    const originalDeadline = fields.current?.querySelector<HTMLInputElement>(
      'input[name="deadline"]',
    )?.defaultValue;
    const payload = {
      title: values.title,
      department: values.department,
      level: values.level,
      description: values.description,
      skills: split(values.skills),
      headcount: Number(values.headcount),
      ...(values.deadline && (!job || values.deadline !== originalDeadline)
        ? { deadline: iso(values.deadline) }
        : {}),
    };
    const groups: Row[] = list(job?.groups);
    const priority = (change: Change) => {
      if (change.kind === "remove") return 0;
      const group = groups.find((row) => row.groupId === change.groupId);
      return change.kind === "edit" && Number(change.quota) < group?.quota
        ? 1
        : 2;
    };
    void a
      .run(async () => {
        let id = savedId.current;
        const updateFields = () => api(`/jobs/${id}`, "PATCH", payload);
        const alreadyCreated = Boolean(id);
        const updateFirst =
          changed && (!job || payload.headcount >= job.headcount);
        const markFieldsSaved = () => {
          savedValues.current = JSON.stringify(values);
          setChanged(false);
        };
        if (!id) {
          const created = await api("/jobs", "POST", payload);
          id = created.id;
          savedId.current = id;
          markFieldsSaved();
        } else if (updateFirst) {
          await updateFields();
          markFieldsSaved();
        }
        for (const [key, change] of Object.entries(changes).sort(
          ([, x], [, y]) => priority(x) - priority(y),
        )) {
          const path = `/jobs/${id}/groups/${change.groupId}`;
          if (change.kind === "remove") await api(path, "DELETE");
          else
            await api(path, "PUT", {
              quota: Number(change.quota),
              ...(change.kind === "add" ? { addOnly: true } : {}),
            });
          setChanges((current) => {
            const next = { ...current };
            delete next[key];
            return next;
          });
        }
        if (changed && !updateFirst && alreadyCreated) {
          await updateFields();
          markFieldsSaved();
        }
        return id;
      })
      .then((id) => {
        if (id && creating) navigate(`/jobs/${id}`, { replace: true });
      });
  }

  function trackChanges(skills?: string) {
    const form = fields.current;
    if (!form || a.busy) return;
    const values = Object.fromEntries(new FormData(form));
    const initial = Object.fromEntries(
      Array.from(form.querySelectorAll("input[name], textarea[name]")).map(
        (input) => {
          const field = input as HTMLInputElement | HTMLTextAreaElement;
          return [field.name, field.defaultValue];
        },
      ),
    );
    initial.skills = list(job?.skills).join(",");
    if (skills !== undefined) values.skills = skills;
    setChanged(
      JSON.stringify(values) !==
        (savedValues.current ?? JSON.stringify(initial)),
    );
  }

  const editor = editable && (
    <form
      ref={fields}
      onChange={() => trackChanges()}
      onSubmit={(event) => {
        event.preventDefault();
        save();
      }}
    >
      <fieldset
        disabled={a.busy}
        className="m-0 grid min-w-0 grid-cols-1 items-start md:grid-cols-3 gap-4 border-0 p-0"
      >
        <JobFields job={job} onSkillsChange={trackChanges} />
      </fieldset>
    </form>
  );

  return (
    <>
      <header className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="m-0 text-3xl font-bold tracking-tight">
            {job?.title ?? "Vị trí tuyển dụng mới"}
          </h1>
          <div className="mt-2 flex flex-wrap items-center gap-1 text-sm text-muted">
            <span className="mr-1">
              {job
                ? `${job.code} · ${job.department}`
                : "Nhập thông tin vị trí"}
            </span>
            {dirty ? (
              <HeaderAction
                icon="save"
                label="Lưu"
                disabled={a.busy || !validGroups}
                onClick={save}
              />
            ) : (
              canCreate && (
                <HeaderAction
                  icon="add"
                  label="Tạo mới"
                  onClick={() => navigate("/jobs/new")}
                />
              )
            )}
            <HeaderAction
              icon="logout"
              label="Thoát"
              disabled={a.busy}
              onClick={() => {
                if (
                  !dirty ||
                  confirm("Thoát khỏi trang và bỏ thay đổi chưa lưu?")
                )
                  navigate("/jobs");
              }}
            />
          </div>
        </div>
        <ol
          aria-label="Trạng thái tuyển dụng"
          className="m-0 flex list-none flex-wrap gap-1 rounded-lg border border-line bg-surface p-1"
        >
          {Object.keys(jobTransitions).map((status) => {
            const current = status === (job?.status ?? "DRAFT");
            const available =
              job &&
              own &&
              !dirty &&
              !a.busy &&
              jobTransitions[job.status]?.includes(status);
            const style = current
              ? "bg-accent text-white"
              : available
                ? "text-ink hover:bg-accent-soft"
                : "text-muted";
            return (
              <li key={status} aria-current={current ? "step" : undefined}>
                {available ? (
                  <button
                    type="button"
                    className={`rounded-md border-0 bg-transparent px-3 py-2 text-sm ${style}`}
                    onClick={() => transitionJob(status)}
                  >
                    {displayLabel(status)}
                  </button>
                ) : (
                  <span
                    className={`block rounded-md px-3 py-2 text-sm ${style}`}
                  >
                    {displayLabel(status)}
                  </span>
                )}
              </li>
            );
          })}
        </ol>
      </header>
      {job ? (
        <JobDescription
          job={job}
          ownsJob={own}
          busy={a.busy || dirty}
          duplicateJob={duplicateJob}
        >
          {editor}
        </JobDescription>
      ) : (
        <Panel title="Mô tả công việc">{editor}</Panel>
      )}
      <JobGroupAllocation
        job={job ?? {}}
        canAllocate={creating || canAllocate}
        allocation={allocation}
        busy={a.busy}
        changes={changes}
        setChanges={setChanges}
      />
    </>
  );
}

export function JobDetail() {
  const model = useJobDetail();
  if (model.creating)
    return model.canCreate ? (
      <JobEditor key="new" model={model} />
    ) : (
      <p>Không có quyền tạo vị trí.</p>
    );
  return (
    <Data q={model.q}>
      {(job) => <JobEditor key={job.id} job={job} model={model} />}
    </Data>
  );
}
