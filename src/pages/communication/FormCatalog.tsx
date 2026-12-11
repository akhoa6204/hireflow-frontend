import { Link } from "react-router-dom";
import { useState } from "react";
import { Button, Data, DataTable, Dialog, Pill } from "../../components/ui";
import { Section } from "../../components/erp";
import { ConfirmActionDialog } from "../../components/ui/ConfirmActionDialog";
import { useAction, useData } from "../../hooks/useRequests";
import { fmt, list } from "../../lib/format";
import { api } from "../../services/http";
import type { Row } from "../../services/types";

export function FormCatalog({ admin }: { admin: boolean }) {
  const [selected, setSelected] = useState<Row>();
  const [disconnect, setDisconnect] = useState<Row>();
  const [page, setPage] = useState(1);
  const limit = 50;
  const rows = useData(`/forms/team?limit=${limit}&page=${page}`);
  const detail = useData(`/forms/${selected?.id ?? ""}`, Boolean(selected));
  const action = useAction();

  return (
    <Section title={admin ? "Biểu mẫu toàn công ty" : "Biểu mẫu của nhóm"}>
      <div className="pt-4">
      <Data q={rows}>
        {(data) => (
          <>
            <DataTable rows={list(data)} columns={[
              ["Biểu mẫu", (item) => (
                admin ? <Link className="font-semibold underline" to={`/forms/${item.id}`}>{item.title}</Link> :
                  <button type="button" className="cursor-pointer border-0 bg-transparent p-0 text-left font-semibold text-ink underline" onClick={() => setSelected(item)}>
                    {item.title}
                  </button>
              )],
              ["Người phụ trách", (item) => item.googleAccount?.user?.fullName],
              ["Trạng thái", (item) => <Pill v={item.status} />],
              ["Đồng bộ lần cuối", (item) => fmt(item.lastSyncAt)],
              ...(admin ? [[
                "Thao tác",
                (item: Row) => item.status !== "DISCONNECTED" && (
                  <Button type="button" variant="secondary" onClick={() => setDisconnect(item)}>
                    Ngắt đồng bộ
                  </Button>
                ),
              ] as [string, (item: Row) => React.ReactNode]] : []),
            ]} />
            <div className="mt-3 flex items-center gap-2">
              <Button type="button" variant="secondary" disabled={page === 1} onClick={() => setPage(page - 1)}>
                Trang trước
              </Button>
              <span className="text-sm">{page}</span>
              <Button type="button" variant="secondary" disabled={list(data).length < limit} onClick={() => setPage(page + 1)}>
                Trang sau
              </Button>
            </div>
          </>
        )}
      </Data>
      <Dialog open={Boolean(selected)} onClose={() => setSelected(undefined)} title={selected?.title ?? "Biểu mẫu"}>
        <Data q={detail}>
          {(record) => (
            <DataTable rows={list(record.mappings)} columns={[
              ["Lựa chọn", (mapping) => mapping.optionValue === "__SINGLE__" ? "Một vị trí" : mapping.optionValue],
              ["Vị trí tuyển dụng", (mapping) => mapping.jobGroup?.job?.title],
            ]} empty="Biểu mẫu chưa có vị trí liên kết." />
          )}
        </Data>
      </Dialog>
      <ConfirmActionDialog open={Boolean(disconnect)} title="Ngắt đồng bộ biểu mẫu?"
        confirmLabel="Ngắt đồng bộ" busy={action.busy} onClose={() => setDisconnect(undefined)}
        onConfirm={async () => {
          if (disconnect && await action.run(() => api(`/forms/${disconnect.id}/disconnect`, "POST")))
            setDisconnect(undefined);
        }}>
        HireFlow sẽ dừng lấy phản hồi mới từ {disconnect?.title}. Biểu mẫu Google và hồ sơ đã nhập vẫn được giữ.
      </ConfirmActionDialog>
      </div>
    </Section>
  );
}
