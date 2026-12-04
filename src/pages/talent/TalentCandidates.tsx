import { fmt, list } from "../../lib/format";
import {
  Button,
  Checkbox,
  Data,
  DataTable, Field, Pagination,
  Panel,
  Select
} from "../../components/ui";
import { Link } from "react-router-dom";

import type { useTalent } from "./useTalent";

export function TalentCandidates({ model }: { model: ReturnType<typeof useTalent> }) {
  const {
    q,
    filterJobOptions,
    canRevoke,
    applyFilters,
    page,
    pages,
    setPage,
    setReinvite,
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
        <Field
          label="Kỹ năng (phân tách bằng dấu phẩy)"
          name="skills"
          maxLength={200}
          required={false}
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
                "Action",
                (r) => (
                  <div className="flex flex-wrap gap-2">
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={() =>
                        setReinvite({
                          id: r.id,
                          jobId: r.application?.job?.id,
                        })
                      }
                    >
                      Ghi nhận tái ứng tuyển
                    </Button>
                    {canRevoke ? (
                      <Button
                        variant="danger"
                        type="button"
                        onClick={() => setPendingRevokeId(r.id)}
                      >
                        Revoke
                      </Button>
                    ) : null}
                  </div>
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
