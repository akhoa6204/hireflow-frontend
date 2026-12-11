import { useForms } from "./useForms";
import { Link } from "react-router-dom";
import { list, fmt } from "../../lib/format";
import { Button, Data, Field, Pill, Pagination } from "../../components/ui";
import { Section } from "../../components/erp";

export function ConnectedFormsPanel({ model }: { model: ReturnType<typeof useForms>["connectedForms"] }) {
  const { q, search, setPage, recordCount, filteredCount, currentPage, pages, pageRecords, busy, changeSearch, copyLink, disconnectForm } = model;

  return (
    <Section title="Biểu mẫu của bạn">
      <div className="pt-4">
      <Data q={q}>
        {() => (
          <>
            {recordCount > 1 && (
              <div className="mb-4">
                <Field
                  label="Tìm theo tên biểu mẫu"
                  type="search"
                  value={search}
                  onChange={changeSearch}
                />
              </div>
            )}
            {filteredCount === 0 ? (
              <p className="m-0 rounded-xl border border-dashed border-line p-5 text-muted">
                {recordCount
                  ? "Không có biểu mẫu khớp với tên đã nhập."
                  : "Hãy kết nối biểu mẫu đầu tiên để tiếp nhận hồ sơ."}
              </p>
            ) : (
              <ul className="m-0 grid list-none gap-3 p-0">
                {pageRecords.map((record) => (
                  <li key={record.id} className="flex flex-wrap items-start gap-3 rounded-xl border border-line p-4 focus-within:border-accent">
                    <div className="min-w-0 flex-[1_1_12rem]">
                      <Link
                        className="wrap-anywhere font-[650] text-accent-hover hover:underline"
                        to={`/forms/${record.id}`}
                      >
                        {record.title}
                      </Link>
                      <p className="m-0 mt-1 wrap-anywhere text-sm text-muted">
                        {list(record.mappings).length} ánh xạ vị trí ·{" "}
                        {record.lastSyncAt
                          ? fmt(record.lastSyncAt)
                          : "Chưa đồng bộ"}
                      </p>
                    </div>
                    <Pill v={record.status} />
                    <div className="flex flex-wrap gap-2 basis-full">
                      {record.responseUrl && (
                        <Button
                          variant="secondary"
                          disabled={busy}
                          onClick={() => copyLink(record.responseUrl)}
                        >
                          Sao chép link ứng tuyển
                        </Button>
                      )}
                      {record.status !== "DISCONNECTED" && (
                        <Button
                          variant="danger"
                          disabled={busy}
                          onClick={() => disconnectForm(record.id)}
                        >
                          Ngắt kết nối
                        </Button>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
            {pages > 1 && (
              <div className="mt-4">
                <Pagination
                  page={currentPage}
                  pages={pages}
                  onChange={setPage}
                />
              </div>
            )}
          </>
        )}
      </Data>
      </div>
    </Section>
  );
}
