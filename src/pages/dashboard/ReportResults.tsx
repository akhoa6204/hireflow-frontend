import { displayLabel } from "../../lib/labels";
import { Link } from "react-router-dom";
import { stageLabels } from "../applications/stages";
import { useState, type ComponentProps } from "react";
import { useData } from "../../hooks/useRequests";
import { list } from "../../lib/format";
import {
  Data, Panel, DataTable,
  Pagination
} from "../../components/ui";
import type { Row } from "../../services/types";

function ReportTable({
  rows,
  ...props
}: ComponentProps<typeof DataTable<Row>>) {
  const [page, setPage] = useState(1);
  const pageSize = 10;
  const pages = Math.max(1, Math.ceil(rows.length / pageSize));
  const currentPage = Math.min(page, pages);
  return (
    <>
      <DataTable
        {...props}
        rows={rows.slice((currentPage - 1) * pageSize, currentPage * pageSize)}
      />
      {pages > 1 && (
        <div className="mt-4">
          <Pagination page={currentPage} pages={pages} onChange={setPage} />
        </div>
      )}
    </>
  );
}


export function ReportResults({ filters, q, openJob }: {
  filters: string;
  q: ReturnType<typeof useData>;
  openJob: (jobId: string) => void;
}) {
  return (
    <Data q={q}>
      {(v) => (
        <>
          <Panel title="Hồ sơ theo giai đoạn">
            <DataTable
              rows={list(v.pipeline)}
              columns={[
                ["Giai đoạn", (r) => displayLabel(r.status)],
                ["Số hồ sơ", (r) => r._count?._all],
              ]}
            />
          </Panel>
          <Panel title="Kết quả theo người phụ trách">
            <ReportTable
              key={filters}
              rows={[...list(v.owners)].sort(
                (a, b) =>
                  (a.ownerName ?? "").localeCompare(
                    b.ownerName ?? "",
                    "vi",
                  ) ||
                  a.ownerId.localeCompare(b.ownerId) ||
                  a.status.localeCompare(b.status),
              )}
              columns={[
                ["Người phụ trách", (r) => r.ownerName || "Chưa có tên"],
                ["Giai đoạn", (r) => stageLabels[r.status] ?? r.status],
                ["Số hồ sơ", (r) => r._count?._all],
              ]}
            />
          </Panel>
          <Panel title="Chỉ tiêu">
            <ReportTable
              key={filters}
              rows={[...list(v.groups)].sort(
                (a, b) =>
                  a.job.title.localeCompare(b.job.title, "vi") ||
                  a.id.localeCompare(b.id),
              )}
              onRowClick={(row) => openJob(row.job.id)}
              columns={[
                [
                  "Vị trí tuyển dụng",
                  (r) => (
                    <Link
                      to={`/jobs/${r.job.id}`}
                      className="text-accent-hover hover:underline"
                    >
                      {r.job.title}
                    </Link>
                  ),
                ],
                ["Chỉ tiêu", (r) => r.quota],
                ["Đã tuyển", (r) => r._count?.applications],
              ]}
            />
          </Panel>
          <Panel title="Nguồn tiếp nhận">
            <DataTable
              rows={list(v.sources)}
              columns={[
                ["Nguồn", (row) => displayLabel(row.source)],
                ["Đã tiếp nhận", (row) => row._count?._all],
              ]}
            />
          </Panel>
        </>
      )}
    </Data>
  );
}
