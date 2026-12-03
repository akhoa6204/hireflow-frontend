import { useCurrentUser } from "../../hooks/useCurrentUser";
import { useData, useAction, usePagedData } from "../../hooks/useRequests";
import { fmt, form, list } from "../../lib/format";
import { Button, Checkbox, Data, DataTable, Dialog, Field, Head, Msg, Pagination, Panel, Select, Textarea } from "../../components/ui";
import { useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../../services/http";

export function Talent() {
  const [pendingRevokeId, setPendingRevokeId] = useState<string | null>(null);
  const [reinvite, setReinvite] = useState<{ id: string; jobId?: string } | null>(null);
  const u = useCurrentUser(),
    a = useAction();
  const [filters, setFilters] = useState<Record<string, string>>({});
  const { result: q, page, pages, setPage } = usePagedData("/talent-pool", filters);
  const jobs = useData("/jobs?status=OPEN&assigned=true&limit=100");
  const jobOptions = list(jobs.data).filter(job => job.id !== reinvite?.jobId).flatMap(job =>
    list(job.groups).filter(group => group.groupId === u.groupId && group.active)
      .map(group => [group.id, `${job.code} · ${job.title}`] as [string, string]));
  return (
    <>
      <Head title="Ứng viên tiềm năng" sub="Ứng viên tiềm năng còn thời hạn lưu trữ" />
      <Msg a={a} />
      <Panel title="Ứng viên">
        <form className="mb-4 grid items-end gap-3 sm:grid-cols-2 lg:grid-cols-5" onSubmit={event => {
          setFilters(form(event));
          setPage(1);
        }}>
          <Select label="Khớp công việc" name="jobId" required={false} options={list(jobs.data).map(job => [job.id, job.title])} />
          <Field label="Kỹ năng (phân tách bằng dấu phẩy)" name="skills" maxLength={200} required={false} />
          <Field label="Cấp độ" name="level" maxLength={80} required={false} />
          <label className="flex items-center gap-2"><Checkbox name="expiringSoon" value="true" /> Hết hạn trong 7 ngày</label>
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
                    <Link to={`/applications/${r.application?.id}`} className="text-accent-hover [text-underline-offset:0.2em] not-hover:no-underline focus-visible:outline-3 focus-visible:outline-[#2d92ad] focus-visible:outline-offset-2">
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
                      <Button type="button" variant="secondary" onClick={() => setReinvite({ id: r.id, jobId: r.application?.job?.id })}>Ghi nhận tái ứng tuyển</Button>
                      {
                    u.role === "HR_LEAD" ? (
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
        {pages > 1 && <div className="mt-4"><Pagination page={page} pages={pages} onChange={setPage} /></div>}
      </Panel>
      <Dialog
        open={pendingRevokeId !== null}
        title="Gỡ khỏi danh sách ứng viên tiềm năng?"
        onClose={() => setPendingRevokeId(null)}
        actions={
          <>
            <Button type="button" variant="secondary" autoFocus onClick={() => setPendingRevokeId(null)}>
              Hủy
            </Button>
            <Button type="button" variant="danger" onClick={() => {
              const id = pendingRevokeId;
              setPendingRevokeId(null);
              if (id) void a.run(() => api(`/talent-pool/${id}/revoke`, "POST"));
            }}>
              Thu hồi
            </Button>
          </>
        }
      >
        Ứng viên sẽ được gỡ khỏi danh sách ứng viên tiềm năng.
      </Dialog>
      <Dialog open={Boolean(reinvite)} onClose={() => setReinvite(null)} title="Ghi nhận đồng ý tái ứng tuyển">
        <Msg a={a} />
        <form className="grid gap-3" onSubmit={event => {
          const values = form(event);
          if (!reinvite) return;
          const entryId = reinvite.id;
          void a.run(async () => {
            const result = await api(`/talent-pool/${entryId}/reinvite`, "POST", values);
            setReinvite(null);
            if (result.status === "DUPLICATE") throw new Error("Ứng viên đã có hồ sơ cho vị trí này. Hồ sơ hiện có được giữ nguyên.");
          });
        }}>
          <Select label="Công việc mới" name="jobGroupId" options={jobOptions} />
          <label className="grid gap-1 text-sm font-semibold">Bằng chứng đồng ý
            <Textarea name="consentEvidence" maxLength={2000} required />
          </label>
          <Button disabled={a.busy || !jobOptions.length}>Tạo hồ sơ sau khi có đồng ý</Button>
        </form>
      </Dialog>
    </>
  );
}
