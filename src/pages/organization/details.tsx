import { roleLabels } from "../../lib/labels";
import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Button, Data, DataTable, Dialog, Field, Head, Msg, Panel, Pill, Select } from "../../components/ui";
import { useCurrentUser } from "../../hooks/useCurrentUser";
import { useAction, useData } from "../../hooks/useRequests";
import { fmt, form, list } from "../../lib/format";
import { api } from "../../services/http";

export function UserDetail() {
  const { id = "" } = useParams();
  const actor = useCurrentUser();
  const query = useData(`/users/${encodeURIComponent(id)}`, !!id);
  const action = useAction();
  const users = useData("/users?limit=100");
  const [confirming, setConfirming] = useState(false);
  const [handoverOpen, setHandoverOpen] = useState(false);
  const [transferred, setTransferred] = useState<number>();
  return (
    <>
      <Head title={query.data?.fullName || "Chi tiết tài khoản"} />
      <Msg a={action} />
      <Data q={query}>{user => (
        <Panel title={user.fullName}>
          <dl className="grid gap-3 sm:grid-cols-2">
            <div><dt className="text-muted">Email</dt><dd className="m-0">{user.email}</dd></div>
            <div><dt className="text-muted">Vai trò</dt><dd className="m-0">{roleLabels[user.role as keyof typeof roleLabels]}</dd></div>
            <div><dt className="text-muted">Nhóm</dt><dd className="m-0">{user.group?.name ?? "Chưa có nhóm"}</dd></div>
            <div><dt className="text-muted">Trạng thái</dt><dd className="m-0"><Pill v={user.status} /></dd></div>
            <div><dt className="text-muted">Ngày tạo</dt><dd className="m-0">{fmt(user.createdAt)}</dd></div>
          </dl>
          {actor.role === "ADMIN" && (
            <form className="mt-4 grid max-w-md gap-3" onSubmit={event => {
              const { fullName } = form(event);
              void action.run(() => api(`/users/${encodeURIComponent(id)}`, "PATCH", { fullName }));
            }}>
              <Field label="Họ tên" name="fullName" defaultValue={user.fullName} maxLength={120} />
              <Button disabled={action.busy}>Lưu họ tên</Button>
            </form>
          )}
          {actor.role === "ADMIN" && user.status === "DEACTIVATED" && (
            <Button type="button" className="mt-4" disabled={action.busy} onClick={() => setConfirming(true)}>Kích hoạt lại</Button>
          )}
          {user.role === "RECRUITER" && user.group?.id && <div className="mt-4 grid gap-2">
            {transferred !== undefined && <p role="status">Đã bàn giao {transferred} hồ sơ.</p>}
            <Button type="button" variant="secondary" onClick={() => setHandoverOpen(true)}>Bàn giao hồ sơ đang xử lý</Button>
            <Dialog open={handoverOpen} onClose={() => setHandoverOpen(false)} title="Bàn giao hồ sơ">
              <Msg a={action} />
              <form className="grid gap-3" onSubmit={event => {
                const input = form(event);
                void action.run(async () => {
                  const result = await api(`/users/${encodeURIComponent(id)}/handover`, "POST", input);
                  setTransferred(result.transferred);
                  setHandoverOpen(false);
                });
              }}>
                <Select label="Người phụ trách thay thế" name="replacementUserId" options={list(users.data)
                  .filter(candidate => candidate.id !== user.id && candidate.groupId === user.group.id && candidate.role === "RECRUITER" && candidate.status === "ACTIVE")
                  .map(candidate => [candidate.id, candidate.fullName])} />
                <p className="text-sm text-muted">Người thay thế phải là chuyên viên tuyển dụng đang hoạt động trong cùng nhóm. Google Calendar và biểu mẫu cần được xử lý riêng.</p>
                <Button disabled={action.busy}>Xác nhận bàn giao</Button>
              </form>
            </Dialog>
          </div>}
        </Panel>
      )}</Data>
      <Dialog open={confirming} onClose={() => setConfirming(false)} title="Kích hoạt lại tài khoản?"
        actions={<>
          <Button type="button" variant="secondary" onClick={() => setConfirming(false)}>Hủy</Button>
          <Button type="button" disabled={action.busy} onClick={() => {
            setConfirming(false);
            void action.run(() => api(`/users/${encodeURIComponent(id)}/reactivate`, "POST"));
          }}>Kích hoạt lại</Button>
        </>}>
        Người dùng sẽ có thể đăng nhập lại và cần kết nối lại tài khoản Google.
      </Dialog>
    </>
  );
}

export function GroupDetail() {
  const { id = "" } = useParams();
  const query = useData(`/groups/${encodeURIComponent(id)}`, !!id);
  const actor = useCurrentUser();
  const action = useAction();
  const [member, setMember] = useState<string>();
  return (
    <>
      <Head title={query.data?.name || "Chi tiết nhóm"} />
      <Msg a={action} />
      <Data q={query}>{group => (
        <Panel title={group.name}>
          <DataTable rows={list(group.users)} columns={[
            ["Thành viên", user => <Link className="text-accent-hover underline" to={`/users/${user.id}`}>{user.fullName}</Link>],
            ["Vai trò", user => roleLabels[user.role as keyof typeof roleLabels]],
            ["Trạng thái", user => <Pill v={user.status} />],
            ["Thao tác", user => actor.role === "ADMIN" && user.id !== actor.id
              ? <Button type="button" variant="danger" disabled={action.busy} onClick={() => setMember(user.id)}>Gỡ khỏi nhóm</Button>
              : null],
          ]} empty="Nhóm chưa có thành viên." />
        </Panel>
      )}</Data>
      <Dialog open={Boolean(member)} title="Gỡ thành viên khỏi nhóm?" onClose={() => setMember(undefined)}
        actions={<>
          <Button type="button" variant="secondary" onClick={() => setMember(undefined)}>Hủy</Button>
          <Button type="button" variant="danger" disabled={action.busy} onClick={() => {
            const userId = member;
            setMember(undefined);
            if (userId) void action.run(() => api(`/groups/${encodeURIComponent(id)}/members/${encodeURIComponent(userId)}`, "DELETE"));
          }}>Xác nhận</Button>
        </>}>Hệ thống sẽ chặn thao tác nếu thành viên còn công việc cần bàn giao.</Dialog>
    </>
  );
}
