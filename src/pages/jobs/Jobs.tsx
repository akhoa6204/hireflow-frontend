import { useState } from "react";
import { ConfirmActionDialog } from "../../components/ui/ConfirmActionDialog";
import { WorkspaceIcon } from "../../components/layout/WorkspaceIcon";
import { useAction } from "../../hooks/useRequests";
import { api } from "../../services/http";
import type { Row } from "../../services/types";
import { useJobList } from "./useJobList";
import { displayLabel } from "../../lib/labels";
import { fmt, list, opt } from "../../lib/format";
import {
  Button,
  Data,
  Field,
  Head,
  Panel,
  Pill,
  Select,
  DataTable,
  Pagination,
} from "../../components/ui";
import { Link } from "react-router-dom";
export function Jobs() {
  const [pendingDelete, setPendingDelete] = useState<Row | null>(null);
  const deletion = useAction();

  async function deleteDraft() {
    if (!pendingDelete || deletion.busy) return;
    const result = await deletion.run(() =>
      api<{ ok: boolean }>(`/jobs/${pendingDelete.id}`, "DELETE"),
    );
    if (result?.ok) setPendingDelete(null);
  }

  const {
    navigate,
    u,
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
        {(u.role === "HR_LEAD" || u.role === "ADMIN") && (
          <Button onClick={() => navigate("/jobs/new")}>+ Tạo vị trí</Button>
        )}
      </Head>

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
            options={["DRAFT", "OPEN", "ON_HOLD", "CLOSED"].map((value) => [
              value,
              displayLabel(value),
            ])}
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
            <DataTable<Row>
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
                ...(u.role === "HR_LEAD"
                  ? [
                      [
                        "Thao tác",
                        (row: Row) =>
                          row.status === "DRAFT" && row.ownerId === u.id ? (
                            <button
                              type="button"
                              disabled={deletion.busy}
                              aria-label={`Xóa bản nháp ${row.code}`}
                              title="Xóa bản nháp"
                              className="inline-grid size-8 place-items-center rounded-lg border border-slate-200 bg-slate-50 text-slate-600 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-50"
                              onClick={() => setPendingDelete(row)}
                            >
                              <WorkspaceIcon name="trash" />
                            </button>
                          ) : null,
                      ] as [string, (row: Row) => React.ReactNode],
                    ]
                  : []),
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
      {pendingDelete && (
        <ConfirmActionDialog
          open
          title="Xóa vị trí bản nháp?"
          confirmLabel="Xóa bản nháp"
          danger
          busy={deletion.busy}
          autoFocusCancel
          onClose={() => {
            if (!deletion.busy) setPendingDelete(null);
          }}
          onConfirm={() => void deleteDraft()}
        >
          Vị trí{" "}
          <strong>
            {pendingDelete.title} · {pendingDelete.code}
          </strong>{" "}
          và các phân bổ nhóm của bản nháp sẽ bị xóa.
        </ConfirmActionDialog>
      )}
    </>
  );
}
