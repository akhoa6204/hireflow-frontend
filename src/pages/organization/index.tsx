import { roleLabels } from "../../lib/labels";
import { useCurrentUser } from "../../hooks/useCurrentUser";
import { useData, useAction } from "../../hooks/useRequests";
import { fmt, list, form, opt } from "../../lib/format";
import { Button, Data, Field, Head, Msg, Panel, Pill, Select, DataTable } from "../../components/ui";
import { api } from "../../services/http";
import type { Row } from "../../services/types";
import { Link } from "react-router-dom";

export function Users() {
  const u = useCurrentUser(),
    q = useData("/users?limit=100"),
    g = useData("/groups"),
    forms = useData("/forms/team?limit=100", u.role === "HR_LEAD"),
    a = useAction();
  return (
    <>
      <Head
        title={u.role === "ADMIN" ? "Tài khoản" : "Nhóm của tôi"}
        sub="Quản lý tài khoản và thành viên"
      />
      <Msg a={a} />
      <Panel title="Mời nhân viên">
        <form
          className="grid gap-4 flex items-end flex-wrap gap-3 mt-4 [&_label]:[flex:1_1_9rem]"
          onSubmit={(e) => {
            const b = form(e);
            void a.run(async () => {
              const result = await api("/users/invitations", "POST", {
                fullName: b.fullName,
                email: b.email,
                role: u.role === "HR_LEAD" ? "RECRUITER" : b.role,
                ...((u.role === "HR_LEAD" ? u.groupId : b.groupId)
                  ? { groupId: u.role === "HR_LEAD" ? u.groupId : b.groupId }
                  : {}),
              });
              if (result.delivery !== "SENT") throw new Error("Chưa gửi được thư mời. Kiểm tra SMTP trước khi mời lại.");
              return result;
            });
          }}
        >
          <Field label="Họ tên" name="fullName" />
          <Field label="Email" name="email" type="email" />
          {u.role === "ADMIN" && (
            <>
              <Select
                label="Vai trò"
                name="role"
                options={(["ADMIN", "HR_LEAD", "RECRUITER"] as const).map((role) => [role, roleLabels[role]])}
              />
              <Select
                label="Nhóm"
                name="groupId"
                required={false}
                options={opt(list(g.data), "name")}
              />
            </>
          )}
          <Button disabled={a.busy}>Gửi lời mời</Button>
        </form>
      </Panel>
      <Panel title="Danh sách">
        <Data q={q}>
          {(v) => (
            <DataTable
              rows={list(v)}
              columns={[
                ["Họ tên", (r) => <Link className="text-accent-hover underline" to={`/users/${r.id}`}>{r.fullName}</Link>],
                ["Email", (r) => r.email],
                ["Vai trò", (r) => roleLabels[r.role as keyof typeof roleLabels]],
                ["Trạng thái", (r) => <Pill v={r.status} />],
                [
                  "Thao tác",
                  (r) =>
                    u.role === "ADMIN" &&
                    r.id !== u.id &&
                    r.status !== "DEACTIVATED" ? (
                      <Button
                        variant="danger"
                        disabled={a.busy}
                        onClick={() => {
                          if (confirm("Vô hiệu hóa tài khoản?"))
                            void a.run(() =>
                              api(`/users/${r.id}/deactivate`, "POST"),
                            );
                        }}
                      >
                        Deactivate
                      </Button>
                    ) : null,
                ],
              ]}
            />
          )}
        </Data>
      </Panel>
      {u.role === "HR_LEAD" && <Panel title="Biểu mẫu của nhóm">
        <Data q={forms}>{data => <DataTable rows={list(data)} columns={[
          ["Form", record => record.title],
          ["Người phụ trách", record => record.googleAccount?.user?.fullName],
          ["Trạng thái", record => <Pill v={record.status} />],
          ["Đồng bộ lần cuối", record => fmt(record.lastSyncAt)],
          ["Lỗi", record => record.lastError ?? "—"],
        ]} />}</Data>
      </Panel>}
    </>
  );
}

export function Groups() {
  const q = useData("/groups"),
    users = useData("/users?limit=100"),
    a = useAction();
  return (
    <>
      <Head title="Nhóm tuyển dụng" sub="Mỗi HR chỉ thuộc một nhóm" />
      <Msg a={a} />
      <Panel title="Tạo nhóm">
        <form
          className="grid gap-4 flex items-end flex-wrap gap-3 mt-4 [&_label]:[flex:1_1_9rem]"
          onSubmit={(e) => {
            const b = form(e);
            void a.run(() => api("/groups", "POST", b));
          }}
        >
          <Field label="Tên nhóm" name="name" />
          <Button disabled={a.busy}>Tạo</Button>
        </form>
      </Panel>
      <Data q={q}>
        {(v) =>
          list(v).map((g: Row) => (
            <Panel key={g.id} title={g.name}>
              <Link className="mb-3 inline-block text-accent-hover underline" to={`/groups/${g.id}`}>Chi tiết nhóm</Link>
              <DataTable
                rows={list(g.users)}
                columns={[
                  ["Thành viên", (r) => r.fullName],
                  ["Vai trò", (r) => roleLabels[r.role as keyof typeof roleLabels]],
                  ["Trạng thái", (r) => <Pill v={r.status} />],
                ]}
              />
              <form
                className="grid gap-4 flex items-end flex-wrap gap-3 mt-4 [&_label]:[flex:1_1_9rem]"
                onSubmit={(e) => {
                  const b = form(e);
                  void a.run(() =>
                    api(`/groups/${g.id}/members/${b.uid}`, "PUT"),
                  );
                }}
              >
                <Select
                  label="Thêm thành viên"
                  name="uid"
                  options={opt(
                    list(users.data).filter(
                      (r) => !r.groupId && r.role !== "ADMIN",
                    ),
                  )}
                />
                <Button disabled={a.busy}>Thêm</Button>
              </form>
            </Panel>
          ))
        }
      </Data>
    </>
  );
}
