import { displayLabel } from "../../lib/labels";
import { DocumentActions } from "../applications/document-actions";
import { useSearchParams } from "react-router-dom";
import { useCurrentUser } from "../../hooks/useCurrentUser";
import { useData, useAction, usePagedData } from "../../hooks/useRequests";
import { list, form, fmt } from "../../lib/format";
import { Textarea, Input, Button, Data, Field, Head, Msg, Panel, Pill, Select, DataTable, Pagination } from "../../components/ui";
import { useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../../services/http";
import type { User, Row } from "../../services/types";
import { InboxMessages } from "./inbox-messages";
import { AttachmentActions } from "./attachment-actions";
import "./forms.css";

function jobOptions(jobs: Row[], u: User): [string, string][] {
  return jobs
    .filter((j) => j.status === "OPEN")
    .flatMap((j) =>
      list(j.groups)
        .filter((g) => g.groupId === u.groupId && g.active)
        .map((g) => [g.id, `${j.code} · ${j.title}`] as [string, string]),
    );
}

function IntakeContent({ receipt }: { receipt: Row }) {
  const messageId = receipt.emailMessage?.id;
  const query = useData(`/inbox/messages/${encodeURIComponent(messageId ?? "")}`, Boolean(messageId));
  const person = receipt.payload?.person ?? receipt.payload ?? {};
  const email = person.email;
  const name = person.fullName && person.fullName !== email ? person.fullName : undefined;
  const customAnswers = list(receipt.payload?.customAnswers);

  return (
    <section aria-label={messageId ? "Email ứng tuyển" : "Thông tin ứng viên"} className="my-4 grid gap-3 rounded-xl border border-line bg-canvas p-4">
      <dl className="m-0 grid gap-1 text-sm">
        {name && <div><dt className="inline font-semibold">Họ tên: </dt><dd className="inline m-0">{name}</dd></div>}
        {email && <div><dt className="inline font-semibold">{messageId ? "Người gửi: " : "Email: "}</dt><dd className="inline m-0 break-all">{email}</dd></div>}
        {!name && !email && <div className="text-muted">Chưa có thông tin liên hệ.</div>}
      </dl>
      {customAnswers.length > 0 && (
        <div className="border-t border-line pt-3">
          <h4 className="m-0 mb-2 text-sm">Câu trả lời bổ sung</h4>
          <dl className="m-0 grid gap-2 text-sm">
            {customAnswers.map((answer, index) => (
              <div key={index}>
                <dt className="font-semibold">{answer.label}</dt>
                <dd className="m-0 whitespace-pre-wrap wrap-anywhere">{list(answer.values).join("\n")}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}
      {messageId && <Data q={query}>{data => {
        const message = list(data.thread).find(item => item.id === messageId);
        return <>
          {message?.receivedAt && <p className="m-0 text-xs text-muted">Nhận lúc {fmt(message.receivedAt)}</p>}
          <div className="border-t border-line pt-3">
            <h4 className="m-0 mb-2 text-sm">Nội dung email</h4>
            <p className="m-0 whitespace-pre-wrap wrap-anywhere text-sm leading-relaxed">{message?.body?.trim() || "Thư không có nội dung dạng văn bản."}</p>
          </div>
        </>;
      }}</Data>}
    </section>
  );
}

export function Inbox() {
  const [search, setSearch] = useSearchParams();
  const tab = search.get("tab") ?? "review";
  const { result: q, page, pages, setPage } = usePagedData("/intakes", { pendingOnly: "true" }, tab === "review", 30_000);
  const u = useCurrentUser(),
    jobs = useData("/jobs?limit=100"),
    a = useAction(),
    [selected, S] = useState("");
  const rows = list(q.data?.data),
    r = rows.find((x) => x.id === selected);
  const options = jobOptions(list(jobs.data), u);
  const suggestions = list(r?.suggestedJobs);
  const savedJob = options.find(([id]) => id === r?.selectedJobGroupId)?.[0];
  const suggestedJob = suggestions.length === 1
    ? options.find(([id]) => id === suggestions[0].jobGroupId)?.[0]
    : undefined;
  const preferredJob = savedJob ?? suggestedJob ?? "";
  const needsRetry = r?.status === "RETRY" || r?.status === "EXCEPTION";
  const attachments = list(r?.emailMessage?.attachments);
  const savedAttachment = r?.payload?.attachmentIndex;
  const preferredAttachment = Number.isInteger(savedAttachment) && attachments[savedAttachment]
    ? String(savedAttachment) : "0";
  return (
    <>
      <Head title="Hộp thư" sub="Hộp thư cá nhân · đồng bộ Gmail" />
      <div className="flex items-center gap-[0.6rem] flex-wrap [margin:0.65rem_0_1rem]">
        {[
          ["review", "Duyệt hồ sơ"],
          ["mail", "Thư cá nhân"],
          ["templates", "Mẫu email"],
        ].map(([v, l]) => (
          <Button
            key={v}
            variant={tab === v ? "primary" : "secondary"}
            onClick={() => setSearch(v === "review" ? {} : { tab: v }, { replace: true })}
          >
            {l}
          </Button>
        ))}
      </div>
      <Msg a={a} />
      {tab === "templates" ? (
        <Templates />
      ) : tab === "mail" ? (
        <InboxMessages />
      ) : (
        <div className="grid [grid-template-columns:minmax(12rem,_1fr)_minmax(0,_2fr)] gap-4 max-[800px]:grid-cols-1">
          <Panel title="Hồ sơ tiếp nhận">
            <Data q={q}>
              {(v) =>
                list(v.data).length === 0 ? <p className="text-sm text-muted">Không có hồ sơ cần xử lý.</p> : list(v.data).map((x) => (
                  <Button
                    variant="secondary"
                    aria-pressed={selected === x.id}
                    className={
                      "block w-full p-[0.8rem] mb-[0.3rem] text-left text-ink [&_small]:block [&_small]:text-muted " + (selected === x.id ? "bg-accent-soft" : "bg-[#f4f7fa]")
                    }
                    key={x.id}
                    onClick={() => S(x.id)}
                  >
                    <strong>
                      {x.payload?.subject || x.payload?.person?.fullName || x.payload?.fullName || displayLabel(x.source)}
                    </strong>
                    <small>
                      {displayLabel(x.source)} · {displayLabel(x.status)}
                    </small>
                  </Button>
                ))
              }
            </Data>
            {pages > 1 && <div className="mt-4"><Pagination page={page} pages={pages} onChange={next => {
              S("");
              setPage(next);
            }} /></div>}
          </Panel>
          <Panel title="Chi tiết tiếp nhận">
            {r ? (
              <>
                <h3 className="text-[1rem]">{r.payload?.subject || r.payload?.person?.fullName || r.payload?.fullName || displayLabel(r.source)}</h3>
                <Pill v={r.status} />
                {r.errorCode && <p className="my-2 text-sm text-muted">Mã lỗi tiếp nhận: {r.errorCode}</p>}
                <IntakeContent receipt={r} />
                {r.source === "GOOGLE_FORMS" && r.payload?.cv?.fileId && (
                  <section aria-label="CV từ Google Forms" className="my-4 grid gap-2">
                    <span className="text-sm">{r.payload.cv.fileName}</span>
                    <DocumentActions id={r.id} fileName={r.payload.cv.fileName || "CV"}
                      mimeType={r.payload.cv.fileName?.toLowerCase().endsWith(".pdf") ? "application/pdf" : "application/octet-stream"}
                      load={preview => api<Blob>(`/intakes/${encodeURIComponent(r.id)}/cv${preview ? "?preview=true" : ""}`, "GET", undefined, true, "blob")} />
                  </section>
                )}
                {attachments.length > 0 && (
                  <section aria-label="CV đính kèm" className="my-4 grid gap-2">
                    <h4 className="m-0 text-sm">CV đính kèm</h4>
                    {attachments.map((attachment, index) => (
                      <div key={index} className="grid gap-1 text-sm text-muted">
                        <span className="wrap-anywhere">{attachment.filename}</span>
                        {r.emailMessage.attachmentAccess && <AttachmentActions messageId={r.emailMessage.id} filename={attachment.filename} index={index} />}
                      </div>
                    ))}
                  </section>
                )}
                {["PENDING_REVIEW", "EXCEPTION", "RETRY"].includes(
                  r.status,
                ) && (
                  <form
                    key={r.id}
                    onSubmit={(e) => {
                      const b = form(e);
                      void a.run(() =>
                        api(`/intakes/${r.id}/approve`, "POST", {
                          jobGroupId: b.jobGroupId,
                          ...(b.attachmentIndex ? { attachmentIndex: Number(b.attachmentIndex) } : {}),
                        }),
                      );
                    }} className="grid gap-4"
                  >
                    <p className="my-[0.45rem] mx-0">
                      Gợi ý:{" "}
                      {list(r.suggestedJobs)
                        .map((x) => x.title)
                        .join(", ") || "Chưa có"}
                    </p>
                    <Select
                      key={preferredJob}
                      label="Chọn vị trí tuyển dụng"
                      name="jobGroupId"
                      options={options}
                      defaultValue={preferredJob}
                    />
                    {attachments.length > 1 && (
                      <Select label="Chọn tệp CV" name="attachmentIndex" options={attachments
                        .map((attachment, index) => [String(index), attachment.filename])} defaultValue={preferredAttachment} />
                    )}
                    <div className="flex items-center gap-[0.6rem] flex-wrap [margin:0.65rem_0_1rem]">
                      <Button type="submit" disabled={a.busy}>
                        {needsRetry ? "Thử tiếp nhận lại" : "Duyệt hồ sơ"}
                      </Button>
                      <Button
                        type="button"
                        variant="danger"
                        disabled={a.busy}
                        onClick={() =>
                          void a.run(() =>
                            api(`/intakes/${r.id}/ignore`, "POST"),
                          )
                        }
                      >
                        Bỏ qua
                      </Button>
                    </div>
                  </form>
                )}
              </>
            ) : (
              <p className="my-[0.45rem] mx-0 text-muted text-[0.9rem]">Chọn một hồ sơ để xem chi tiết.</p>
            )}
          </Panel>
        </div>
      )}
    </>
  );
}

export function Templates() {
  const u = useCurrentUser(),
    q = useData("/templates"),
    a = useAction(),
    [edit, E] = useState<Row | null>(null),
    [copy, setCopy] = useState<Row | null>(null);
  return (
    <>
      <Msg a={a} />
      <Panel title={edit ? "Chỉnh sửa mẫu email" : copy ? "Sao chép mẫu email cá nhân" : "Tạo mẫu email"}>
        <form
          key={edit?.id ?? (copy ? `copy-${copy.id}` : "new")}
          onSubmit={(e) => {
            const b = form(e);
            void a.run(async () => {
              await api(
                edit ? `/templates/${edit.id}` : "/templates",
                edit ? "PATCH" : "POST",
                edit ? { name: b.name, subject: b.subject, body: b.body } : b,
              );
              E(null);
              setCopy(null);
            });
          }} className="grid gap-4"
        >
          {!edit && (
            <Select
              label="Phạm vi"
              name="scope"
              defaultValue={copy ? "PERSONAL" : undefined}
              options={
                !copy && u.role === "HR_LEAD"
                  ? [
                      ["PERSONAL", "Cá nhân"],
                      ["GROUP", "Nhóm"],
                    ]
                  : [["PERSONAL", "Cá nhân"]]
              }
            />
          )}
          <label className="flex flex-col gap-[0.3rem] text-[0.875rem] font-[650] [&:has(input[type=checkbox])]:flex-row [&:has(input[type=checkbox])]:items-center">
            Tên
            <Input name="name" defaultValue={edit?.name ?? (copy ? `${copy.name.slice(0, 89)} (bản sao)` : undefined)} required />
          </label>
          <label className="flex flex-col gap-[0.3rem] text-[0.875rem] font-[650] [&:has(input[type=checkbox])]:flex-row [&:has(input[type=checkbox])]:items-center">
            Tiêu đề email
            <Input name="subject" defaultValue={edit?.subject ?? copy?.subject} required />
          </label>
          <label className="flex flex-col gap-[0.3rem] text-[0.875rem] font-[650] [&:has(input[type=checkbox])]:flex-row [&:has(input[type=checkbox])]:items-center">
            Nội dung
            <Textarea rows={4} name="body" defaultValue={edit?.body ?? copy?.body} required />
          </label>
          <p className="my-[0.45rem] mx-0 text-muted text-[0.9rem]">
            Biến:{" "}
            {
              "{{candidateName}}, {{jobTitle}}, {{companyName}}, {{recruiterName}}, {{interviewTime}}, {{interviewLocation}}"
            }
          </p>
          <div className="flex items-center gap-[0.6rem] flex-wrap [margin:0.65rem_0_1rem]">
            <Button disabled={a.busy}>Lưu</Button>
            {(edit || copy) && (
              <Button
                type="button"
                variant="secondary"
                onClick={() => { E(null); setCopy(null); }}
              >
                Hủy
              </Button>
            )}
          </div>
        </form>
      </Panel>
      <Data q={q}>
        {(v) => (
          <DataTable
            rows={list(v)}
            columns={[
              ["Tên", (r) => r.name],
              ["Phạm vi", (r) => displayLabel(r.scope)],
              ["Tiêu đề email", (r) => r.subject],
              [
                "Thao tác",
                (r) => {
                  const canEdit = (r.scope === "PERSONAL" && r.creatorId === u.id) ||
                    (r.scope === "GROUP" && u.role === "HR_LEAD");
                  return (
                    <div className="flex flex-wrap gap-2">
                      <Button type="button" variant="secondary" onClick={() => { E(null); setCopy(r); }}>
                        Sao chép
                      </Button>
                      {canEdit && <>
                        <Button type="button" variant="secondary" onClick={() => { setCopy(null); E(r); }}>
                          Chỉnh sửa
                        </Button>
                        <Button type="button" variant="danger" onClick={() => {
                          if (confirm("Xóa mẫu email?")) void a.run(() => api(`/templates/${r.id}`, "DELETE"));
                        }}>
                          Xóa
                        </Button>
                      </>}
                    </div>
                  );
                },
              ],
            ]}
          />
        )}
      </Data>
    </>
  );
}

const FORMS_PAGE_SIZE = 10;

export function Forms() {
  const u = useCurrentUser(),
    q = useData("/forms"),
    jobs = useData("/jobs?limit=100"),
    a = useAction(),
    [url, U] = useState(""),
    [search, setSearch] = useState(""),
    [page, setPage] = useState(1),
    [f, F] = useState<Row | null>(null),
    [mode, M] = useState("SINGLE_JOB"),
    [jobQ, J] = useState("");
  const questions = list(f?.items)
    .filter((x) => x.questionItem?.question)
    .map((x) => ({
      id: x.questionItem.question.questionId,
      title: x.title,
      q: x.questionItem.question,
    }));
  const choices = list(
    questions.find((x) => x.id === jobQ)?.q.choiceQuestion?.options,
  );
  return (
    <div className="forms-workspace">
      <Head title="Biểu mẫu ứng tuyển" sub="Quản lý biểu mẫu ứng tuyển và kết nối với các vị trí được giao." />
      <Msg a={a} />
      <div className="forms-layout">
        <Panel title="Kết nối Google Forms">
          <p className="forms-meta">Dán đường dẫn chỉnh sửa để đọc câu hỏi và chọn vị trí tuyển dụng.</p>
          <form
            className="forms-fields mt-4"
            onSubmit={(e) => {
              e.preventDefault();
              F(null);
              J("");
              void a.run(async () =>
                F(await api("/forms/inspect", "POST", { editUrl: url })),
              );
            }}
          >
            <Field
              label="Đường dẫn chỉnh sửa trên Google Forms"
              value={url}
              onChange={U}
              type="url"
              required
            />
            <Button disabled={a.busy}>Đọc câu hỏi</Button>
          </form>
          {f && (
            <form
              onSubmit={(e) => {
                const b = form(e);
                void a.run(async () => {
                  await api("/forms", "POST", {
                    externalId: f.formId,
                    mode,
                    fieldMapping: {
                      fullName: b.fullName,
                      email: b.email,
                      cv: b.cv,
                      ...(b.phone ? { phone: b.phone } : {}),
                      ...(mode === "MULTIPLE_JOBS" ? { job: jobQ } : {}),
                    },
                    jobMappings:
                      mode === "SINGLE_JOB"
                        ? [{ optionValue: "__SINGLE__", jobGroupId: b.single }]
                        : choices.map((x, i) => ({
                            optionValue: x.value,
                            jobGroupId: b["map" + i],
                          })),
                    ...(f.responderUri ? { responseUrl: f.responderUri } : {}),
                  });
                  F(null);
                  U("");
                });
              }} className="forms-fields forms-setup"
            >
              <h3 className="forms-section-heading">{f.info?.title || "Ánh xạ biểu mẫu"}</h3>
              <div className="forms-fields">
                {[
                  ["fullName", "Họ tên"],
                  ["email", "Email"],
                  ["phone", "Điện thoại"],
                  ["cv", "CV"],
                ].map(([k, l]) => (
                  <Select
                    key={k}
                    label={l}
                    name={k}
                    required={k !== "phone"}
                    options={questions
                      .filter((x) =>
                        k === "cv"
                          ? !!x.q.fileUploadQuestion
                          : !!x.q.textQuestion,
                      )
                      .map((x) => [x.id, x.title])}
                  />
                ))}
                <Select
                  label="Phạm vi tuyển dụng"
                  value={mode}
                  onChange={M}
                  options={[
                    ["SINGLE_JOB", "Một vị trí"],
                    ["MULTIPLE_JOBS", "Nhiều vị trí"],
                  ]}
                />
                {mode === "SINGLE_JOB" ? (
                  <Select
                    label="Vị trí tuyển dụng"
                    name="single"
                    required
                    options={jobOptions(list(jobs.data), u)}
                  />
                ) : (
                  <Select
                    label="Câu hỏi vị trí"
                    value={jobQ}
                    onChange={J}
                    options={questions
                      .filter((x) =>
                        ["RADIO", "DROP_DOWN"].includes(x.q.choiceQuestion?.type),
                      )
                      .map((x) => [x.id, x.title])}
                  />
                )}
              </div>
              {mode === "MULTIPLE_JOBS" &&
                choices.map((x, i) => (
                  <Select
                    key={i}
                    label={x.value}
                    required
                    name={"map" + i}
                    options={jobOptions(list(jobs.data), u)}
                  />
                ))}
              <Button
                disabled={a.busy || (mode === "MULTIPLE_JOBS" && !choices.length)}
              >
                Kết nối và đồng bộ
              </Button>
            </form>
          )}
        </Panel>
        <Panel title="Biểu mẫu của bạn">
          <Data q={q}>
            {(value) => {
              const records = list(value);
              const needle = search.trim().toLocaleLowerCase("vi");
              const visible = records.filter((record) =>
                String(record.title ?? "").toLocaleLowerCase("vi").includes(needle),
              );
              const pages = Math.max(1, Math.ceil(visible.length / FORMS_PAGE_SIZE));
              const currentPage = Math.min(page, pages);
              const offset = (currentPage - 1) * FORMS_PAGE_SIZE;
              const pageRecords = visible.slice(offset, offset + FORMS_PAGE_SIZE);
              return (
                <>
                  {records.length > 1 && (
                    <div className="forms-search">
                      <Field
                        label="Tìm theo tên biểu mẫu"
                        type="search"
                        value={search}
                        onChange={(value) => {
                          setSearch(value);
                          setPage(1);
                        }}
                      />
                    </div>
                  )}
                  {visible.length === 0 ? (
                    <p className="forms-empty">
                      {records.length ? "Không có biểu mẫu khớp với tên đã nhập." : "Hãy kết nối biểu mẫu đầu tiên để tiếp nhận hồ sơ."}
                    </p>
                  ) : (
                    <ul className="forms-list">
                      {pageRecords.map((record) => (
                        <li key={record.id} className="forms-list-item">
                          <div className="forms-list-content">
                            <Link className="forms-title-link" to={`/forms/${record.id}`}>
                              {record.title}
                            </Link>
                            <p className="forms-meta">{list(record.mappings).length} ánh xạ vị trí · {record.lastSyncAt ? fmt(record.lastSyncAt) : "Chưa đồng bộ"}</p>
                          </div>
                          <Pill v={record.status} />
                          <div className="forms-actions">
                            {record.responseUrl && (
                              <Button variant="secondary" disabled={a.busy} onClick={() => void a.run(() => navigator.clipboard.writeText(record.responseUrl))}>
                                Sao chép link ứng tuyển
                              </Button>
                            )}
                            {record.status !== "DISCONNECTED" && (
                              <Button variant="danger" disabled={a.busy} onClick={() => {
                                if (confirm("Ngắt kết nối biểu mẫu?")) void a.run(() => api(`/forms/${record.id}/disconnect`, "POST"));
                              }}>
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
                      <Pagination page={currentPage} pages={pages} onChange={setPage} />
                    </div>
                  )}
                </>
              );
            }}
          </Data>
        </Panel>
      </div>
    </div>
  );
}
