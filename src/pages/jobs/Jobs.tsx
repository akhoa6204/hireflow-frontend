import { useJobList } from "./useJobList";
import { displayLabel } from "../../lib/labels";
import { fmt, list, split, iso, form, opt } from "../../lib/format";
import {
  Button,
  Data, Field,
  Head,
  Panel,
  Pill,
  Select,
  DataTable,
  Pagination
} from "../../components/ui";
import { Link } from "react-router-dom";
import { api } from "../../services/http";
import { JobFields } from "./JobFields";
export function Jobs() {
  const {
    navigate,
    u,
    a,
    show,
    S,
    search,
    setSearch,
    status,
    setStatus,
    groupId,
    setGroupId,
    groupOptions,
    q,
    page,
    pages,
    setPage,
  } = useJobList();
  return (
    <>
      <Head
        title={
          u.role === "RECRUITER" ? "Vị trí được giao" : "Vị trí tuyển dụng"
        }
        sub="Quản lý nhu cầu tuyển dụng"
      >
        {u.role === "HR_LEAD" && (
          <Button onClick={() => S(!show)}>+ Tạo vị trí</Button>
        )}
      </Head>

      {show && (
        <Panel title="Tạo vị trí tuyển dụng">
          <form
            className="grid gap-4 grid-cols-[repeat(auto-fit,minmax(min(100%,13rem),1fr))] items-end"
            onSubmit={(e) => {
              const b = form(e);
              void a.run(() =>
                api("/jobs", "POST", {
                  ...b,
                  headcount: +b.headcount,
                  skills: split(b.skills),
                  deadline: b.deadline ? iso(b.deadline) : undefined,
                }),
              );
            }}
          >
            <JobFields />
            <Button disabled={a.busy}>Tạo bản nháp</Button>
          </form>
        </Panel>
      )}
      <Panel title="Danh sách vị trí tuyển dụng">
        <div className="mb-4 grid gap-3 sm:grid-cols-3">
          <Field
            label="Tìm theo mã hoặc tên vị trí"
            type="search"
            maxLength={120}
            required={false}
            value={search}
            onChange={(value) => {
              setSearch(value);
              setPage(1);
            }}
          />
          <Select
            label="Trạng thái"
            required={false}
            value={status}
            options={["DRAFT", "OPEN", "ON_HOLD", "CLOSED", "ARCHIVED"].map(
              (value) => [value, displayLabel(value)],
            )}
            onChange={(value) => {
              setStatus(value);
              setPage(1);
            }}
          />
          <Select
            label="Nhóm"
            required={false}
            value={groupId}
            options={opt(list(groupOptions.data), "name")}
            onChange={(value) => {
              setGroupId(value);
              setPage(1);
            }}
          />
        </div>
        <Data q={q}>
          {(v) => (
            <DataTable
              rows={list(v.data)}
              onRowClick={(row) => navigate(`/jobs/${row.id}`)}
              columns={[
                [
                  "Mã vị trí",
                  (r) => (
                    <Link
                      to={`/jobs/${r.id}`}
                      className="text-accent-hover underline-offset-[0.2em] not-hover:no-underline focus-visible:outline-3 focus-visible:outline-[#2d92ad] focus-visible:outline-offset-2"
                    >
                      {r.code}
                    </Link>
                  ),
                ],
                ["Vị trí", (r) => r.title],
                ["Trạng thái", (r) => <Pill v={r.status} />],
                ["Chỉ tiêu", (r) => r.headcount],
                [
                  "Hạn tuyển",
                  (r) => (
                    <span>
                      {fmt(r.deadline)}
                      {r.status === "OPEN" &&
                        r.deadline &&
                        new Date(r.deadline) < new Date() && (
                          <span className="ml-2 rounded bg-amber-50 px-2 py-1 text-sm text-amber-900">
                            Quá hạn
                          </span>
                        )}
                    </span>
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
    </>
  );
}
