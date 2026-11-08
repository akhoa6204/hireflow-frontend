import { displayLabel } from "../../lib/labels";
import { useCurrentUser } from "../../hooks/useCurrentUser";
import { useData, useAction, usePagedData } from "../../hooks/useRequests";
import { fmt, list, split, iso, form, opt } from "../../lib/format";
import { Textarea, Input, Button, Data, Dialog, Field, Head, Msg, Panel, Pill, Select, DataTable, Pagination } from "../../components/ui";
import { useId, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { api } from "../../services/http";

function JobFields() {
  return (
    <>
      <Field label="Tên vị trí" name="title" />
      <Field label="Phòng ban" name="department" />
      <Field label="Cấp độ" name="level" />
      <Field label="Kỹ năng (phân cách dấu phẩy)" name="skills" />
      <Field label="Chỉ tiêu tuyển dụng" name="headcount" type="number" />
      <Field
        label="Hạn tuyển"
        name="deadline"
        type="datetime-local"
        required={false}
      />
      <label className="flex flex-col gap-[0.3rem] text-[0.875rem] font-[650] [&:has(input[type=checkbox])]:flex-row [&:has(input[type=checkbox])]:items-center">
        JD
        <Textarea rows={4} name="description" required />
      </label>
    </>
  );
}

export function Jobs() {
  const navigate = useNavigate();
  const u = useCurrentUser(),
    a = useAction(),
    [show, S] = useState(false);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [groupId, setGroupId] = useState("");
  const groupOptions = useData("/groups");
  const { result: q, page, pages, setPage } = usePagedData("/jobs", { search, status, groupId });
  return (
    <>
      <Head
        title={u.role === "RECRUITER" ? "Vị trí được giao" : "Vị trí tuyển dụng"}
        sub="Quản lý nhu cầu tuyển dụng"
      >
        {u.role === "HR_LEAD" && (
          <Button onClick={() => S(!show)}>+ Tạo vị trí</Button>
        )}
      </Head>
      <Msg a={a} />
      {show && (
        <Panel title="Tạo vị trí tuyển dụng">
          <form
            className="grid gap-4 [grid-template-columns:repeat(auto-fit,_minmax(min(100%,_13rem),_1fr))] items-end"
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
          <Field label="Tìm theo mã hoặc tên vị trí" type="search" maxLength={120} required={false} value={search}
            onChange={value => { setSearch(value); setPage(1); }} />
          <Select label="Trạng thái" required={false} value={status}
            options={["DRAFT", "OPEN", "ON_HOLD", "CLOSED", "ARCHIVED"].map(value => [value, displayLabel(value)])}
            onChange={value => { setStatus(value); setPage(1); }} />
          <Select label="Nhóm" required={false} value={groupId}
            options={opt(list(groupOptions.data), "name")}
            onChange={value => { setGroupId(value); setPage(1); }} />
        </div>
        <Data q={q}>
          {(v) => (
            <DataTable
              rows={list(v.data)}
              onRowClick={row => navigate(`/jobs/${row.id}`)}
              columns={[
                ["Mã vị trí", (r) => <Link to={`/jobs/${r.id}`} className="text-accent-hover [text-underline-offset:0.2em] not-hover:no-underline focus-visible:outline-3 focus-visible:outline-[#2d92ad] focus-visible:outline-offset-2">{r.code}</Link>],
                ["Vị trí", (r) => r.title],
                ["Trạng thái", (r) => <Pill v={r.status} />],
                ["Chỉ tiêu", (r) => r.headcount],
                ["Hạn tuyển", (r) => (
                  <span>
                    {fmt(r.deadline)}
                    {r.status === "OPEN" && r.deadline && new Date(r.deadline) < new Date() &&
                      <span className="ml-2 rounded bg-amber-50 px-2 py-1 text-sm text-amber-900">Quá hạn</span>}
                  </span>
                )],
              ]}
            />
          )}
        </Data>
        {pages > 1 && <div className="mt-4"><Pagination page={page} pages={pages} onChange={setPage} /></div>}
      </Panel>
    </>
  );
}

type AvailableGroup = { id: string; name: string };

function AddJobGroup({ jobId, action }: { jobId: string; action: ReturnType<typeof useAction> }) {
  const options = useData(`/jobs/${jobId}/available-groups`);
  const dropdownId = useId();
  const [selectedId, setSelectedId] = useState("");
  const [quickOpen, setQuickOpen] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [dialogSearch, setDialogSearch] = useState("");
  const [quota, setQuota] = useState("");
  const groups: AvailableGroup[] = list(options.data);
  const selected = groups.find(group => group.id === selectedId);
  const matches = (value: string) => {
    const term = value.trim().toLocaleLowerCase("vi");
    return groups.filter(group => group.name.toLocaleLowerCase("vi").includes(term));
  };
  const choose = (group: AvailableGroup) => {
    setSelectedId(group.id);
    setQuickOpen(false);
    setDialogOpen(false);
  };
  const choices = (items: AvailableGroup[]) => items.length ? items.map(group => (
    <button type="button" key={group.id} onClick={() => choose(group)}
      className="block w-full cursor-pointer rounded-md border-0 bg-transparent px-3 py-2 text-left text-sm text-ink hover:bg-accent-soft focus-visible:outline-2 focus-visible:outline-accent">
      {group.name}
    </button>
  )) : <p className="px-3 text-sm text-muted">Không tìm thấy nhóm phù hợp.</p>;

  return (
    <>
      <form className="mt-4 grid gap-3" onSubmit={event => {
        const values = form(event);
        if (!selected) return;
        void action.run(async () => {
          await api(`/jobs/${jobId}/groups/${selected.id}`, "PUT", { quota: Number(values.quota), addOnly: true });
          setSelectedId("");
          setQuota("");
        });
      }}>
        <Data q={options}>{() => groups.length ? (
          <div className="relative grid gap-1" onBlur={event => {
            if (!event.currentTarget.contains(event.relatedTarget)) setQuickOpen(false);
          }} onKeyDown={event => {
            if (event.key === "Escape" && quickOpen) {
              event.currentTarget.querySelector("button")?.focus();
              setQuickOpen(false);
            }
          }}>
            <span className="text-sm font-semibold">Nhóm cần thêm</span>
            <Button type="button" variant="secondary" aria-expanded={quickOpen} aria-controls={dropdownId}
              className="flex w-full items-center justify-between text-left" aria-label={selected ? `Nhóm cần thêm: ${selected.name}` : "Chọn nhóm cần thêm"}
              onClick={() => { setSearch(""); setQuickOpen(!quickOpen); }}>
              {selected?.name ?? "Chọn nhóm…"} <span aria-hidden="true">⌄</span>
            </Button>
            {quickOpen && <div id={dropdownId} className="absolute inset-x-0 top-full z-10 mt-1 grid gap-1 rounded-lg border border-line bg-surface p-2 shadow-lg">
              <Input type="search" aria-label="Tìm nhanh nhóm" placeholder="Tìm theo tên nhóm…" autoFocus
                value={search} onChange={event => setSearch(event.target.value)}
                onKeyDown={event => { if (event.key === "Enter") event.preventDefault(); }} />
              {choices(matches(search).slice(0, 6))}
              {groups.length > 6 && <Button type="button" variant="secondary"
                onClick={() => { setDialogSearch(search); setQuickOpen(false); setDialogOpen(true); }}>Tìm thêm…</Button>}
            </div>}
          </div>
        ) : <p className="m-0 text-sm text-muted">Không còn nhóm nào để phân bổ.</p>}</Data>
        {groups.length > 0 && <>
          <Field label="Chỉ tiêu" name="quota" type="number" min={1} step={1} value={quota} onChange={setQuota} />
          <Button disabled={!selected || action.busy}>Lưu phân bổ</Button>
        </>}
      </form>
      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} title="Tìm nhóm để phân bổ"
        actions={<Button type="button" variant="secondary" onClick={() => setDialogOpen(false)}>Đóng</Button>}>
        <Field label="Tên nhóm" type="search" required={false} value={dialogSearch} onChange={setDialogSearch} />
        <div className="mt-3 max-h-[45dvh] overflow-auto rounded-lg border border-line p-1">{choices(matches(dialogSearch))}</div>
      </Dialog>
    </>
  );
}

export function JobDetail() {
  const { id } = useParams(),
    u = useCurrentUser(),
    q = useData("/jobs/" + id),
    a = useAction();
  const [editingGroupId, setEditingGroupId] = useState<string | null>(null);
  return (
    <>
      <Msg a={a} />
      <Data q={q}>
        {(j) => {
          const own = j.ownerId === u.id,
            allocate = j.status !== "ARCHIVED" && (own || u.role === "ADMIN");
          return (
            <>
              <Head title={j.title} sub={`${j.code} · ${j.department}`}>
                <Pill v={j.status} />
              </Head>
              <Panel title="Mô tả công việc">
                <p className="my-[0.45rem] mx-0 whitespace-pre-wrap wrap-anywhere font-[inherit]">{j.description}</p>
                <p className="my-[0.45rem] mx-0">
                  {j.level} · Chỉ tiêu {j.headcount} · Hạn tuyển {fmt(j.deadline)}
                </p>
                {own && (
                  <div className="flex items-center gap-[0.6rem] flex-wrap [margin:0.65rem_0_1rem]">
                    {(
                      {
                        DRAFT: ["OPEN"],
                        OPEN: ["ON_HOLD", "CLOSED"],
                        ON_HOLD: ["OPEN", "CLOSED"],
                        CLOSED: ["OPEN", "ARCHIVED"],
                      } as Record<string, string[]>
                    )[j.status]?.map((s) => (
                      <Button
                        key={s}
                        disabled={a.busy}
                        onClick={() => {
                          if (confirm(`Chuyển vị trí sang trạng thái “${displayLabel(s)}”?`))
                            void a.run(() =>
                              api(`/jobs/${id}/transition`, "POST", { to: s }),
                            );
                        }}
                      >
                        {displayLabel(s)}
                      </Button>
                    ))}
                    <Button
                      variant="secondary"
                      onClick={() =>
                        void a.run(() => api(`/jobs/${id}/duplicate`, "POST"))
                      }
                    >
                      Nhân bản
                    </Button>
                  </div>
                )}
                {own && j.status !== "ARCHIVED" && (
                  <details>
                    <summary className="focus-visible:outline-3 focus-visible:outline-[#2d92ad] focus-visible:outline-offset-2">Chỉnh sửa vị trí</summary>
                    <form
                      className="grid gap-4 [grid-template-columns:repeat(auto-fit,_minmax(min(100%,_13rem),_1fr))] items-end"
                      onSubmit={(e) => {
                        const b = form(e);
                        void a.run(() =>
                          api(`/jobs/${id}`, "PATCH", {
                            title: b.title,
                            department: b.department,
                            level: b.level,
                            description: b.description,
                            skills: split(b.skills),
                            headcount: +b.headcount,
                            ...(b.deadline
                              ? { deadline: iso(b.deadline) }
                              : {}),
                          }),
                        );
                      }}
                    >
                      {[
                        ["title", "Tên vị trí"],
                        ["department", "Phòng ban"],
                        ["level", "Cấp độ"],
                        ["skills", "Kỹ năng"],
                        ["headcount", "Chỉ tiêu tuyển dụng"],
                      ].map(([k, label]) => (
                        <label key={k} className="flex flex-col gap-[0.3rem] text-[0.875rem] font-[650] [&:has(input[type=checkbox])]:flex-row [&:has(input[type=checkbox])]:items-center">
                          {label}
                          <Input
                            name={label}
                            defaultValue={
                              k === "skills" ? list(j.skills).join(", ") : j[k]
                            }
                            required={k !== "skills"}
                            type={k === "headcount" ? "number" : "text"}
                          />
                        </label>
                      ))}
                      <Field
                        label="Hạn tuyển mới (bỏ trống để giữ nguyên)"
                        name="deadline"
                        type="datetime-local"
                        required={false}
                      />
                      <label className="flex flex-col gap-[0.3rem] text-[0.875rem] font-[650] [&:has(input[type=checkbox])]:flex-row [&:has(input[type=checkbox])]:items-center">
                        JD
                        <Textarea rows={4}
                          name="description"
                          defaultValue={j.description}
                          required
                        />
                      </label>
                      <Button disabled={a.busy}>Lưu</Button>
                    </form>
                  </details>
                )}
              </Panel>
              <Panel title="Phân bổ nhóm">
                <p className="text-sm text-muted">Chuyên viên tuyển dụng đang hoạt động trong nhóm được phân bổ sẽ tự động thấy vị trí và có thể tiếp nhận hồ sơ.</p>
                <DataTable
                  rows={list(j.groups)}
                  columns={[
                    [
                      "Nhóm",
                      (r) => r.group?.name ?? "Chưa có tên",
                    ],
                    ["Chỉ tiêu", (r) => {
                      if (!allocate || !r.active) return r.quota;
                      const groupName = r.group?.name ?? "nhóm";
                      if (editingGroupId !== r.groupId) {
                        return (
                          <button type="button" disabled={a.busy} onClick={() => setEditingGroupId(r.groupId)}
                            aria-label={`Sửa chỉ tiêu của ${groupName}, hiện tại ${r.quota}`}
                            className="cursor-pointer rounded border-0 bg-transparent px-2 py-1 text-accent underline decoration-dotted underline-offset-4 hover:bg-accent-soft focus-visible:outline-2 focus-visible:outline-accent">
                            {r.quota}
                          </button>
                        );
                      }
                      return (
                        <form className="flex flex-wrap items-center gap-2" onSubmit={event => {
                          const { quota } = form(event);
                          const value = Number(quota);
                          if (value === r.quota) {
                            setEditingGroupId(null);
                            return;
                          }
                          void a.run(async () => {
                            await api(`/jobs/${id}/groups/${r.groupId}`, "PUT", { quota: value });
                            setEditingGroupId(null);
                          });
                        }} onKeyDown={event => {
                          if (event.key === "Escape" && !a.busy) setEditingGroupId(null);
                        }}>
                          <Input aria-label={`Chỉ tiêu của ${groupName}`} name="quota" type="number" min={1} step={1}
                            defaultValue={r.quota} autoFocus onFocus={event => event.currentTarget.select()}
                            required disabled={a.busy} className="w-20" />
                          <Button disabled={a.busy}>Lưu</Button>
                          <Button type="button" variant="secondary" disabled={a.busy}
                            onClick={() => setEditingGroupId(null)}>Hủy</Button>
                        </form>
                      );
                    }],
                    ["Đã tuyển", (r) => r._count?.applications ?? "—"],
                    ["Phân bổ", (r) => r.active ? "Đang hoạt động" : "Đã gỡ"],
                    ["Thao tác", (r) => allocate && r.active ? (
                      <Button variant="danger" type="button" disabled={a.busy}
                        onClick={() => {
                          if (confirm("Gỡ nhóm khỏi vị trí này?")) void a.run(() => api(`/jobs/${id}/groups/${r.groupId}`, "DELETE"));
                        }}>Gỡ nhóm</Button>
                    ) : null],
                  ]}
                />
                {allocate && id && <AddJobGroup key={id} jobId={id} action={a} />}
              </Panel>
            </>
          );
        }}
      </Data>
    </>
  );
}
