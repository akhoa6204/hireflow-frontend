import { WorkspaceIcon } from "../../components/layout/WorkspaceIcon";
import { TokenInput } from "../../components/TokenInput";
import { fmt, list } from "../../lib/format";
import {
  Button,
  Checkbox,
  Data,
  DataTable,
  Field,
  Pagination,
  Panel,
  Select,
} from "../../components/ui";
import { Link, useNavigate } from "react-router-dom";

import type { useTalent } from "./useTalent";

export function TalentCandidates({
  model,
}: {
  model: ReturnType<typeof useTalent>;
}) {
  const navigate = useNavigate();
  const {
    q,
    filterJobOptions,
    applyFilters,
    page,
    pages,
    setPage,
    setPendingRevokeId,
  } = model;

  return (
    <Panel title="Ứng viên">
      <form
        className="mb-4 grid items-end gap-3 sm:grid-cols-2 lg:grid-cols-5"
        onSubmit={applyFilters}
      >
        <Select
          label="Khớp công việc"
          name="jobId"
          required={false}
          options={filterJobOptions}
        />
        <TokenInput
          label="Kỹ năng"
          name="skills"
          initialValues={[]}
          maxLength={200}
        />
        <Field label="Cấp độ" name="level" maxLength={80} required={false} />
        <label className="flex items-center gap-2">
          <Checkbox name="expiringSoon" value="true" /> Hết hạn trong 7 ngày
        </label>
        <Button>Áp dụng</Button>
      </form>
      <Data q={q}>
        {(v) => (
          <DataTable
            rows={list(v.data)}
            onRowClick={(row) => {
              if (row.application?.id)
                navigate(`/applications/${row.application.id}`);
            }}
            columns={[
              [
                "Ứng viên",
                (r) => (
                  <Link
                    to={`/applications/${r.application?.id}`}
                    className="text-accent-hover underline-offset-[0.2em] not-hover:no-underline focus-visible:outline-3 focus-visible:outline-[#2d92ad] focus-visible:outline-offset-2"
                  >
                    {r.application?.candidate?.fullName}
                  </Link>
                ),
              ],
              ["Vị trí trước đây", (r) => r.application?.job?.title],
              ["Kỹ năng", (r) => list(r.application?.skills).join(", ")],
              ["Hết hạn", (r) => fmt(r.expiresAt)],
              [
                "Thao tác",
                (row) => (
                  <button
                    type="button"
                    title="Gỡ khỏi danh sách tiềm năng"
                    aria-label="Gỡ khỏi danh sách tiềm năng"
                    className="inline-grid size-8 cursor-pointer place-items-center rounded-md border-0 bg-transparent text-muted hover:bg-red-50 hover:text-red-700 focus-visible:outline-2 focus-visible:outline-accent"
                    onClick={() => {
                      if (typeof row.id === "string")
                        setPendingRevokeId(row.id);
                    }}
                  >
                    <WorkspaceIcon name="close" />
                  </button>
                ),
              ],
            ]}
          />
        )}
      </Data>
      {pages > 1 && (
        <div className="mt-4">
          <Pagination page={page} pages={pages} onChange={setPage} />
        </div>
      )}
    </Panel>
  );
}
