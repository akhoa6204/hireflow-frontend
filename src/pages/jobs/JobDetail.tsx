import { HeaderAction } from "../../components/layout/HeaderAction";
import { ConfirmActionDialog } from "../../components/ui/ConfirmActionDialog";
import { useCallback, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { JobGroupAllocation, type Change } from "./JobGroupAllocation";
import { JobAssignments } from "./JobAssignments";
import { JobDescription } from "./JobDescription";
import { initialJobFields, JobFields, type JobFieldValues } from "./JobFields";
import { useJobDetail } from "./useJobDetail";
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

function JobEditor({ job, model }: { job?: Row; model: Model }) {
  const navigate = useNavigate();
  const fields = useRef<HTMLFormElement>(null);
  const savedId = useRef<string | undefined>(job?.id);
  const [savedValues, setSavedValues] = useState(() => initialJobFields(job));
  const [values, setValues] = useState(savedValues);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [confirmExit, setConfirmExit] = useState(false);
  const changed = (Object.keys(values) as (keyof JobFieldValues)[]).some(
    (key) => values[key] !== savedValues[key],
  );
  const changeField = useCallback(
    (field: keyof JobFieldValues, value: string) => {
      setValues((current) =>
        current[field] === value ? current : { ...current, [field]: value },
      );
    },
    [],
  );
  const changeSkills = useCallback(
    (value: string) => changeField("skills", value),
    [changeField],
  );
  const [changes, setChanges] = useState<Record<string, Change>>({});
  const { a, canAllocate, canCreate, own, allocation, transitionJob } = model;
  const creating = !job;
  const editable = creating || own;
  const canDelete = Boolean(job && own && canCreate && (model.admin || job.ownerId === model.actorId) && job.status === "DRAFT");
  const dirty = changed || Object.keys(changes).length > 0;
  const needsGroup = creating && model.admin;
  const validGroups = (!needsGroup || Object.values(changes).some(({ kind, groupId }) => kind === "add" && groupId)) &&
    Object.values(changes).every(
    ({ kind, groupId, quota }) =>
      kind === "remove" ||
      (groupId && Number.isSafeInteger(Number(quota)) && Number(quota) > 0),
  );

  async function deleteDraft() {
    if (!canDelete || !job || a.busy) return;
    const deleted = await a.run(() =>
      api<{ ok: boolean }>(`/jobs/${job.id}`, "DELETE"),
    );
    if (deleted?.ok) navigate("/jobs", { replace: true });
  }

  function save() {
    if (
      a.busy ||
      !validGroups ||
      (editable && !fields.current?.reportValidity())
    )
      return;
    const payload = {
      title: values.title,
      department: values.department,
      level: values.level,
      description: values.description,
      skills: split(values.skills),
      headcount: Number(values.headcount),
      ...(values.deadline &&
      (!savedId.current || values.deadline !== savedValues.deadline)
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
          changed &&
          (!job || payload.headcount >= Number(savedValues.headcount));
        const markFieldsSaved = () => {
          setSavedValues(values);
        };
        if (!id) {
          const created = await api("/jobs", "POST", {
            ...payload,
            ...(model.admin ? { allocations: Object.values(changes).flatMap((change) =>
              change.kind === "remove" ? [] : [{ groupId: change.groupId, quota: Number(change.quota) }],
            ) } : {}),
          });
          id = created.id;
          savedId.current = id;
          markFieldsSaved();
          setChanges({});
          return id;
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

  const editor = editable && (
    <form
      ref={fields}
      onSubmit={(event) => {
        event.preventDefault();
        save();
      }}
    >
      <fieldset
        disabled={a.busy}
        className="m-0 grid min-w-0 grid-cols-1 items-start md:grid-cols-3 gap-4 border-0 p-0"
      >
        <JobFields
          values={values}
          initialSkills={list(job?.skills)}
          onChange={changeField}
          onSkillsChange={changeSkills}
        />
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
            {creating || dirty ? (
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
            {canDelete && (
              <HeaderAction
                icon="trash"
                label="Xóa bản nháp"
                disabled={a.busy}
                onClick={() => setConfirmDelete(true)}
              />
            )}
            <HeaderAction
              icon="logout"
              label="Thoát"
              disabled={a.busy}
              onClick={() => {
                if (dirty) setConfirmExit(true);
                else navigate("/jobs");
              }}
            />
          </div>
        </div>
        <ol
          aria-label="Trạng thái tuyển dụng"
          className="m-0 flex list-none flex-wrap gap-1 border border-line bg-white p-1"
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
                    className={`border-0 bg-transparent px-3 py-2 text-sm ${style}`}
                    onClick={() => transitionJob(status)}
                  >
                    {displayLabel(status)}
                  </button>
                ) : (
                  <span
                    className={`block px-3 py-2 text-sm ${style}`}
                  >
                    {displayLabel(status)}
                  </span>
                )}
              </li>
            );
          })}
        </ol>
      </header>
      <ConfirmActionDialog
        open={confirmExit}
        title="Bỏ thay đổi chưa lưu?"
        confirmLabel="Bỏ thay đổi và thoát"
        danger
        autoFocusCancel
        onClose={() => setConfirmExit(false)}
        onConfirm={() => navigate("/jobs")}
      >
        Các chỉnh sửa chưa lưu sẽ bị mất khi bạn quay về danh sách vị trí.
      </ConfirmActionDialog>
      {canDelete && (
        <ConfirmActionDialog
          open={confirmDelete}
          title="Xóa vị trí bản nháp?"
          confirmLabel="Xóa bản nháp"
          danger
          busy={a.busy}
          autoFocusCancel
          onClose={() => {
            if (!a.busy) setConfirmDelete(false);
          }}
          onConfirm={() => void deleteDraft()}
        >
          Vị trí <strong>{job?.title}</strong> và các phân bổ nhóm của bản nháp
          sẽ bị xóa.
        </ConfirmActionDialog>
      )}
      {job ? (
        <JobDescription job={job}>{editor}</JobDescription>
      ) : (
        <Panel title="Mô tả công việc">{editor}</Panel>
      )}
      <JobGroupAllocation
        job={job ?? {}}
        canAllocate={creating ? model.admin : canAllocate}
        allocation={allocation}
        busy={a.busy}
        changes={changes}
        setChanges={setChanges}
      />
      {job && !model.admin && (
        <JobAssignments job={job} groupId={model.groupId} canEdit={model.lead} />
      )}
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
