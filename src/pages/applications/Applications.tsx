import { useApplicationList } from "./useApplicationList";
import { list, statuses } from "../../lib/format";
import {
  Checkbox,
  Button,
  Data,
  Field,
  Head, Panel,
  Pill, DataTable,
  Pagination
} from "../../components/ui";
import {
  Link
} from "react-router-dom";
import { stageLabels } from "./stages";
import { ManualApplication } from "./manual-application";

export function Applications() {
  const {
    user,
    creating,
    setCreating,
    status,
    mine,
    navigate,
    search,
    detailState,
    q,
    page,
    pages,
    setPage,
    setFilter,
  } = useApplicationList();
  return (
    <>
      <Head
        title="Ứng viên"
        sub="Tìm kiếm và theo dõi hồ sơ ứng viên theo giai đoạn tuyển dụng."
      >
        {user.groupId && (
          <Button type="button" onClick={() => setCreating(true)}>
            Tạo hồ sơ thủ công
          </Button>
        )}
      </Head>
      {creating && user.groupId && (
        <ManualApplication
          groupId={user.groupId}
          onClose={() => setCreating(false)}
          onCreated={(id) =>
            navigate(`/applications/${id}`, { state: detailState })
          }
        />
      )}
      <Panel title="Hồ sơ ứng tuyển">
        <div className="mb-4 flex flex-wrap items-end gap-4">
          <div className="w-full sm:max-w-92">
            <Field
              label="Tìm theo tên hoặc email"
              type="search"
              required={false}
              maxLength={120}
              value={search}
              onChange={(value) => setFilter("search", value, true)}
            />
          </div>
          <label className="flex min-h-10 items-center gap-2 text-sm font-semibold">
            <Checkbox
              checked={mine}
              onChange={(event) =>
                setFilter("mine", event.target.checked ? "true" : "")
              }
            />
            Chỉ hồ sơ của tôi
          </label>
        </div>
        <div
          className="mb-4 flex gap-1 overflow-x-auto border-b border-line py-1"
          role="group"
          aria-label="Lọc theo giai đoạn"
        >
          {["", ...statuses].map((stage) => (
            <button
              key={stage}
              type="button"
              aria-pressed={status === stage}
              onClick={() => setFilter("stage", stage)}
              className="min-h-10 shrink-0 cursor-pointer rounded-lg border-0 bg-transparent px-3 text-sm font-semibold text-muted hover:bg-canvas focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent aria-pressed:bg-accent-soft aria-pressed:text-accent"
            >
              {stageLabels[stage] ?? "Tất cả"}
            </button>
          ))}
        </div>
        <Data q={q}>
          {(v) => (
            <DataTable
              rows={list(v.data)}
              onRowClick={(row) =>
                navigate(`/applications/${row.id}`, { state: detailState })
              }
              columns={[
                [
                  "Ứng viên",
                  (r) => (
                    <div className="flex min-w-48 items-center gap-3">
                      <span
                        aria-hidden="true"
                        className="grid size-9 shrink-0 place-items-center rounded-full bg-accent-soft text-xs font-bold text-accent"
                      >
                        {r.candidate?.fullName
                          ?.trim()
                          .split(/\s+/)
                          .slice(-2)
                          .map((part: string) => part[0])
                          .join("")}
                      </span>
                      <div className="min-w-0">
                        <Link
                          to={`/applications/${r.id}`}
                          state={detailState}
                          className="font-semibold text-ink no-underline hover:text-accent hover:underline focus-visible:outline-2 focus-visible:outline-accent"
                        >
                          {r.candidate?.fullName}
                        </Link>
                        {r.candidate?.normalizedEmail && (
                          <span className="block break-all text-xs text-muted">
                            {r.candidate.normalizedEmail}
                          </span>
                        )}
                      </div>
                    </div>
                  ),
                ],
                ["Vị trí", (r) => r.job?.title],
                ["Phụ trách", (r) => r.owner?.fullName],
                [
                  "Giai đoạn",
                  (r) => <Pill v={r.status} label={stageLabels[r.status]} />,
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
    </>
  );
}
