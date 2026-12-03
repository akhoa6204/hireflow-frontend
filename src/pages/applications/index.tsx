import { displayLabel } from "../../lib/labels";
import { FeedbackDetails } from "../interviews/feedback-details";
import { useCurrentUser } from "../../hooks/useCurrentUser";
import { useData, useAction, usePagedData } from "../../hooks/useRequests";
import { fmt, list, split, iso, statuses, form, opt } from "../../lib/format";
import {
  Textarea,
  Checkbox,
  Button,
  Data,
  Field,
  Head,
  Msg,
  Panel,
  Pill,
  Select,
  DataTable,
  Pagination,
} from "../../components/ui";
import { useState } from "react";
import { useParams, useSearchParams, useNavigate, Link } from "react-router-dom";
import { api } from "../../services/http";
import { BrandLogo } from "../../components/branding/BrandLogo";
import { stageLabels } from "./stages";
import { ManualApplication } from "./manual-application";
import { DocumentActions } from "./document-actions";

const pipelineActions: Record<string, string[]> = {
  SCREENING: ["INTERVIEW", "REJECTED", "WITHDRAWN"],
  INTERVIEW: ["EVALUATION", "REJECTED", "WITHDRAWN"],
  EVALUATION: ["OFFER", "REJECTED", "WITHDRAWN"],
  OFFER: ["HIRED", "REJECTED", "WITHDRAWN"],
};

function PipelineAction({ id, status, isLead, action }: {
  id: string;
  status: string;
  isLead: boolean;
  action: ReturnType<typeof useAction>;
}) {
  const [target, setTarget] = useState("");
  const options = (pipelineActions[status] ?? []).filter(value => value !== "HIRED" || isLead);
  if (options.length === 0) return null;

  const isProposal = target === "OFFER" || target === "REJECTED";
  return (
    <form className="grid gap-4 mt-4" onSubmit={(event) => {
      const entry = form(event);
      void action.run(() => isProposal
        ? api(`/applications/${id}/proposals`, "POST", {
          proposedStatus: target,
          reason: entry.reason,
          potential: entry.potential === "on",
        })
        : api(`/applications/${id}/transition`, "POST", {
          to: target,
          ...(entry.reason ? { reason: entry.reason } : {}),
        })
      ).then(result => {
        if (result) setTarget("");
      });
    }}>
      <Select label="Thao tác tuyển dụng" value={target} onChange={setTarget}
        options={options.map(value => [value, value === "OFFER" ? "Gửi đề nghị tuyển dụng" : stageLabels[value]])} />
      {target && (
        <Field key={target} label={target === "HIRED" ? "Bằng chứng ứng viên chấp nhận đề nghị tuyển dụng" : "Lý do"}
          name="reason" required={isProposal || target === "HIRED"} />
      )}
      {target === "REJECTED" && (
        <label className="flex items-center gap-2 text-sm">
          <Checkbox name="potential" /> Đề xuất lưu vào danh sách ứng viên tiềm năng
        </label>
      )}
      {isProposal && <p className="m-0 text-sm text-muted">Hồ sơ sẽ chuyển trạng thái sau khi trưởng nhóm tuyển dụng duyệt đề xuất.</p>}
      <Button type="submit" disabled={action.busy || !target}>
        {isProposal ? "Gửi đề xuất" : "Chuyển bước"}
      </Button>
    </form>
  );
}

export function Applications() {
  const user = useCurrentUser();
  const [creating, setCreating] = useState(false);
  const [params, setParams] = useSearchParams();
  const requestedStage = params.get("stage") ?? "";
  const status = statuses.includes(requestedStage) ? requestedStage : "";
  const mine = params.get("mine") === "true";
  const navigate = useNavigate();
  const search = params.get("search") ?? "";
  const detailState = { applicationListSearch: params.toString() };
  const { result: q, page, pages, setPage } = usePagedData("/applications", { status, search, ownerId: mine ? user.id : "" });

  function setFilter(key: string, value: string, replace = false) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace });
    setPage(1);
  }

  return (
    <>
      <Head title="Ứng viên" sub="Tìm kiếm và theo dõi hồ sơ ứng viên theo giai đoạn tuyển dụng.">
        {user.groupId && <Button type="button" onClick={() => setCreating(true)}>Tạo hồ sơ thủ công</Button>}
      </Head>
      {creating && user.groupId && <ManualApplication groupId={user.groupId}
        onClose={() => setCreating(false)}
        onCreated={id => navigate(`/applications/${id}`, { state: detailState })} />}
      <Panel title="Hồ sơ ứng tuyển">
        <div className="mb-4 flex flex-wrap items-end gap-4">
          <div className="w-full sm:max-w-92">
            <Field label="Tìm theo tên hoặc email" type="search" required={false} maxLength={120} value={search}
              onChange={value => setFilter("search", value, true)} />
          </div>
          <label className="flex min-h-10 items-center gap-2 text-sm font-semibold">
            <Checkbox checked={mine} onChange={event => setFilter("mine", event.target.checked ? "true" : "")} />
            Chỉ hồ sơ của tôi
          </label>
        </div>
        <div className="mb-4 flex gap-1 overflow-x-auto border-b border-line py-1" role="group" aria-label="Lọc theo giai đoạn">
          {["", ...statuses].map(stage => (
            <button key={stage} type="button" aria-pressed={status === stage} onClick={() => setFilter("stage", stage)}
              className="min-h-10 shrink-0 cursor-pointer rounded-lg border-0 bg-transparent px-3 text-sm font-semibold text-muted hover:bg-canvas focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent aria-pressed:bg-accent-soft aria-pressed:text-accent">
              {stageLabels[stage] ?? "Tất cả"}
            </button>
          ))}
        </div>
        <Data q={q}>
          {(v) => (
            <DataTable
              rows={list(v.data)}
              onRowClick={row => navigate(`/applications/${row.id}`, { state: detailState })}
              columns={[
                [
                  "Ứng viên",
                  (r) => (
                    <div className="flex min-w-48 items-center gap-3">
                      <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-full bg-accent-soft text-xs font-bold text-accent">
                        {r.candidate?.fullName?.trim().split(/\s+/).slice(-2).map((part: string) => part[0]).join("")}
                      </span>
                      <div className="min-w-0">
                        <Link to={`/applications/${r.id}`} state={detailState} className="font-semibold text-ink no-underline hover:text-accent hover:underline focus-visible:outline-2 focus-visible:outline-accent">
                          {r.candidate?.fullName}
                        </Link>
                        {r.candidate?.normalizedEmail && <span className="block break-all text-xs text-muted">{r.candidate.normalizedEmail}</span>}
                      </div>
                    </div>
                  ),
                ],
                ["Vị trí", (r) => r.job?.title],
                ["Phụ trách", (r) => r.owner?.fullName],
                ["Giai đoạn", (r) => <Pill v={r.status} label={stageLabels[r.status]} />],
              ]}
            />
          )}
        </Data>
        {pages > 1 && <div className="mt-4"><Pagination page={page} pages={pages} onChange={setPage} /></div>}
      </Panel>
    </>
  );
}

type EmailSchedule = { date: string; time: string; location: string; calendarUrl: string; meetUrl?: string };

export function ApplicationDetail() {
  const { id } = useParams(),
    u = useCurrentUser(),
    q = useData("/applications/" + id),
    users = useData("/users?limit=100", u.role === "HR_LEAD"),
    templates = useData("/templates"),
    a = useAction(),
    [templateId, setTemplateId] = useState(""),
    [interviewId, setInterviewId] = useState(""),
    [draftSchedule, setDraftSchedule] = useState<{ interviewId: string; details: EmailSchedule }>(),
    [companyName, setCompanyName] = useState("HireFlow"),
    [subject, SS] = useState(""),
    [body, SB] = useState(""),
    [mode, SM] = useState("ONLINE");
  return (
    <>
      <Msg a={a} />
      <Data q={q}>
        {(r) => {
          const isLead = u.role === "HR_LEAD";
          const edit = isLead || r.ownerId === u.id;
          const transferOptions = isLead
            ? opt(list(users.data).filter(user => user.status === "ACTIVE" && user.id !== r.ownerId))
            : [];
          const hasPipelineActions = (pipelineActions[r.status] ?? []).some(value => value !== "HIRED" || isLead);
          const latestAnswers = new Map<string, { label: string; values: string[] }>();
          // The API returns intake records newest first.
          for (const intake of list(r.intakes)) {
            for (const answer of list(intake.customAnswers)) {
              const label = String(answer.label ?? "").trim();
              const key = label.toLocaleLowerCase("vi");
              const values = list(answer.values);
              if (key && values.length && !latestAnswers.has(key)) {
                latestAnswers.set(key, { label, values });
              }
            }
          }
          return (
            <>
              <Head
                title={r.candidate?.fullName}
                sub={`${r.job?.title} · ${r.candidate?.normalizedEmail}`}
              >
                <Pill v={r.status} />
              </Head>
              <Panel title="CV & hồ sơ">
                {r.sharedPhone && <p className="rounded-md bg-amber-50 p-3 text-sm text-amber-900">Một hồ sơ khác có cùng số điện thoại. Hãy kiểm tra thủ công trước khi xử lý.</p>}
                <p className="my-[0.45rem] mx-0">
                  Điện thoại: {r.candidate?.phone || "—"}
                </p>
                <p className="my-[0.45rem] mx-0">
                  Kỹ năng: {list(r.skills).join(", ") || "—"} · Cấp độ:{" "}
                  {r.level || "—"}
                </p>
                <DataTable
                  rows={list(r.documents)}
                  columns={[
                    ["Tệp", (d) => d.fileName],
                    ["Phiên bản", (d) => d.version],
                    ["Dung lượng", (d) => d.size.toLocaleString("vi-VN") + " byte"],
                    ["Thao tác", (d) => <DocumentActions id={d.id} fileName={d.fileName} mimeType={d.mimeType} />],
                  ]}
                />
                {edit && (
                  <form
                    className="grid gap-4 flex items-end flex-wrap gap-3 mt-4 [&_label]:[flex:1_1_9rem]"
                    onSubmit={(e) => {
                      const b = form(e);
                      void a.run(() =>
                        api(`/applications/${id}/profile`, "PATCH", {
                          phone: b.phone,
                          skills: split(b.skills),
                          ...(b.level ? { level: b.level } : {}),
                        }),
                      );
                    }}
                  >
                    <Field key={r.candidate?.phone ?? ""} label="Số điện thoại" name="phone"
                      type="tel" autoComplete="tel" maxLength={50} required={false}
                      defaultValue={r.candidate?.phone ?? ""} />
                    <Field label="Kỹ năng" name="skills" required={false} defaultValue={list(r.skills).join(", ")} />
                    <Field label="Cấp độ" name="level" required={false} defaultValue={r.level ?? ""} />
                    <Button disabled={a.busy}>Lưu thông tin</Button>
                  </form>
                )}
              </Panel>
              <Panel title="Đánh giá phỏng vấn">
                {list(r.interviews).some(interview => list(interview.attendees).length > 0) ? (
                  <div className="grid gap-4">
                    {list(r.interviews).filter(interview => list(interview.attendees).length > 0).map(interview => (
                      <section key={interview.id} className="rounded-lg border border-line p-4">
                        <h3 className="m-0 mb-3 text-sm font-semibold">{fmt(interview.startAt)}</h3>
                        <ul className="m-0 grid list-none gap-3 p-0">
                          {list(interview.attendees).map(person => (
                            <li key={person.id} className="break-words">
                              <p className="m-0 mb-1 text-sm text-muted">{person.email}</p>
                              <FeedbackDetails feedback={person.feedback} />
                            </li>
                          ))}
                        </ul>
                      </section>
                    ))}
                  </div>
                ) : <p className="text-sm text-muted">Chưa có đánh giá phỏng vấn.</p>}
              </Panel>
              <Panel title="Nguồn tiếp nhận">
                <DataTable rows={list(r.intakes)} columns={[
                  ["Nguồn", intake => displayLabel(intake.source)],
                  ["Trạng thái", intake => <Pill v={intake.status} />],
                  ["Tiếp nhận", intake => fmt(intake.createdAt)],
                  ...(list(r.intakes).some(intake => intake.manualNote) ? [[
                    "Ghi chú",
                    (intake: { manualNote?: string }) => <span className="whitespace-pre-wrap wrap-anywhere">{intake.manualNote || "—"}</span>,
                  ] as [string, (intake: { manualNote?: string }) => React.ReactNode]] : []),
                ]} />
              </Panel>
              {latestAnswers.size > 0 && (
                <Panel title="Câu trả lời bổ sung">
                  <p className="text-sm text-muted">Câu trả lời gần nhất theo từng trường.</p>
                  <dl className="grid gap-3 sm:grid-cols-2">
                    {[...latestAnswers].map(([key, answer]) => (
                      <div key={key}>
                        <dt className="font-semibold">{answer.label}</dt>
                        <dd className="m-0 whitespace-pre-wrap wrap-anywhere">{answer.values.join("\n")}</dd>
                      </div>
                    ))}
                  </dl>
                </Panel>
              )}
              {edit && (hasPipelineActions || transferOptions.length > 0) && (
                <Panel title="Tiến trình tuyển dụng">
                  <PipelineAction key={r.id + r.status} id={r.id} status={r.status}
                    isLead={isLead} action={a} />
                  {transferOptions.length > 0 && (
                    <form
                      className="grid gap-4 flex items-end flex-wrap gap-3 mt-4 [&_label]:[flex:1_1_9rem]"
                      onSubmit={(e) => {
                        const b = form(e);
                        void a.run(() =>
                          api(`/applications/${id}/owner`, "PUT", {
                            recruiterId: b.uid,
                          }),
                        );
                      }}
                    >
                      <Select
                        label="Chuyển người phụ trách trong nhóm"
                        name="uid"
                        options={transferOptions}
                      />
                      <Button disabled={a.busy}>Chuyển</Button>
                    </form>
                  )}
                </Panel>
              )}
              <Panel title="Đề xuất quyết định tuyển dụng">
                {list(r.proposals).length === 0 && (
                  <p className="text-sm text-muted">Chưa có đề xuất. Khi chuyên viên tuyển dụng gửi đề xuất từ chối hoặc gửi đề nghị tuyển dụng, trưởng nhóm tuyển dụng sẽ xem và duyệt tại đây.</p>
                )}
                {list(r.proposals).map((p) => (
                  <div className="border-b border-line py-3 px-0" key={p.id}>
                    <strong>{displayLabel(p.proposedStatus)}</strong> <Pill v={p.status} />
                    <p className="my-[0.45rem] mx-0">{p.reason}</p>
                    {u.role === "HR_LEAD" && p.status === "PENDING" && (
                      <form
                        className="grid gap-4 flex items-end flex-wrap gap-3 mt-4 [&_label]:[flex:1_1_9rem]"
                        onSubmit={(e) => {
                          const b = form(e);
                          void a.run(() =>
                            api(`/proposals/${p.id}/review`, "POST", {
                              approve: b.decision === "approve",
                              reason: b.reason,
                              ...(b.consent
                                ? { consentEvidence: b.consent }
                                : {}),
                            }),
                          );
                        }}
                      >
                        <Select
                          label="Quyết định"
                          name="decision"
                          options={[
                            ["approve", "Duyệt"],
                            ["decline", "Từ chối đề xuất"],
                          ]}
                        />
                        <Field label="Lý do" name="reason" />
                        <Field
                          label="Bằng chứng đồng ý danh sách ứng viên tiềm năng"
                          name="consent"
                          required={false}
                        />
                        <Button disabled={a.busy}>Xác nhận</Button>
                      </form>
                    )}
                  </div>
                ))}
              </Panel>
              {edit && r.status === "INTERVIEW" && (
                <Panel title="Đặt lịch phỏng vấn">
                  <form
                    className="grid gap-4 [grid-template-columns:repeat(auto-fit,_minmax(min(100%,_13rem),_1fr))] items-end"
                    onSubmit={(e) => {
                      const b = form(e);
                      void a.run(async () => {
                        const result = await api(
                          `/applications/${id}/interviews`,
                          "POST",
                          {
                            startAt: iso(b.start),
                            endAt: iso(b.end),
                            timezone:
                              Intl.DateTimeFormat().resolvedOptions().timeZone,
                            mode,
                            ...(mode === "OFFLINE"
                              ? { location: b.location }
                              : {}),
                            interviewerEmails: split(b.emails),
                          },
                        );
                        if (result.status === "ERROR")
                          throw new Error(
                            "Google Calendar chưa tạo được lịch; xem Interviews.",
                          );
                      });
                    }}
                  >
                    <Field label="Bắt đầu" name="start" type="datetime-local" />
                    <Field label="Kết thúc" name="end" type="datetime-local" />
                    <Select
                      label="Hình thức"
                      value={mode}
                      onChange={SM}
                      options={[
                        ["ONLINE", "Google Meet"],
                        ["OFFLINE", "Tại văn phòng"],
                      ]}
                    />
                    {mode === "OFFLINE" && (
                      <Field label="Địa điểm" name="location" />
                    )}
                    <Field label="Email người phỏng vấn, cách nhau bằng dấu phẩy" name="emails" />
                    <Button disabled={a.busy}>Tạo lịch</Button>
                  </form>
                </Panel>
              )}
              {edit && (
                <Panel title="Gửi email">
                  <div className="mb-4 grid items-end gap-3 sm:grid-cols-[1fr_1fr_auto]">
                    <Select label="Mẫu email" required={false} value={templateId}
                      options={opt(list(templates.data), "name")} onChange={setTemplateId} />
                    <Select label="Lịch phỏng vấn (cho mẫu có lịch)" required={false} value={interviewId}
                      options={list(r.interviews).map(interview => [interview.id, `${fmt(interview.startAt)} · ${displayLabel(interview.status)}`])}
                      onChange={setInterviewId} />
                    <Button type="button" variant="secondary" disabled={!templateId || a.busy}
                      onClick={() => void a.run(async () => {
                        const draft = await api(`/templates/${templateId}/preview`, "POST", {
                          applicationId: id,
                          ...(interviewId ? { interviewId } : {}),
                        });
                        SS(draft.subject);
                        SB(draft.body);
                        setCompanyName(draft.companyName || "HireFlow");
                        setDraftSchedule(draft.schedule && interviewId ? { interviewId, details: draft.schedule } : undefined);
                      })}>
                      Điền mẫu
                    </Button>
                  </div>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (confirm("Gửi email thật cho ứng viên?"))
                        void a.run(async () => {
                          const r = await api(
                            `/applications/${id}/emails`,
                            "POST",
                            {
                              subject,
                              body,
                              ...(draftSchedule ? { interviewId: draftSchedule.interviewId } : {}),
                              idempotencyKey: crypto.randomUUID(),
                            },
                          );
                          if (r.status !== "SUCCEEDED")
                            throw new Error(
                              "Trạng thái gửi chưa xác định. Kiểm tra Gmail trước khi gửi lại.",
                            );
                          return r;
                        });
                    }}
                    className="grid gap-4"
                  >
                    <Field label="Tiêu đề email" value={subject} onChange={SS} />
                    <label className="flex flex-col gap-[0.3rem] text-[0.875rem] font-[650] [&:has(input[type=checkbox])]:flex-row [&:has(input[type=checkbox])]:items-center">
                      Nội dung
                      <Textarea
                        rows={4}
                        required
                        value={body}
                        onChange={(e) => SB(e.target.value)}
                      />
                    </label>
                    {body && <section aria-label="Bản xem trước email" className="overflow-hidden rounded-xl border border-line bg-surface">
                      <div className="p-5 text-sm leading-relaxed">
                        <p className="m-0 whitespace-pre-wrap break-words">{body}</p>
                        {draftSchedule && <div className="mt-4">
                          <p className="m-0 font-bold text-accent">Lịch phỏng vấn</p>
                          <p className="my-2"><strong>{draftSchedule.details.date}</strong><br />{draftSchedule.details.time}
                            {!draftSchedule.details.meetUrl && draftSchedule.details.location && <><br />{draftSchedule.details.location}</>}
                          </p>
                          <div className="flex flex-wrap items-center gap-3">
                            <a href={draftSchedule.details.calendarUrl} target="_blank" rel="noreferrer" className="text-[#1155cc] underline">Thêm vào Google Calendar</a>
                            {draftSchedule.details.meetUrl && <a href={draftSchedule.details.meetUrl} target="_blank" rel="noreferrer" className="text-[#1155cc] underline">Mở Google Meet</a>}
                          </div>
                        </div>}
                      </div>
                      <div className="mx-5 mb-5 flex items-center gap-3 text-sm"><BrandLogo symbolOnly size={44} alt="" /><strong className="border-l-2 border-accent pl-3">{companyName}</strong></div>
                    </section>}
                    <Button disabled={a.busy}>Gửi email</Button>
                  </form>
                </Panel>
              )}
              <Panel title="Lịch sử">
                <DataTable
                  rows={list(r.histories)}
                  columns={[
                    ["Từ", (h) => displayLabel(h.from)],
                    ["Đến", (h) => displayLabel(h.to)],
                    ["Lý do", (h) => h.reason],
                    ["Thời gian", (h) => fmt(h.createdAt)],
                  ]}
                />
              </Panel>
            </>
          );
        }}
      </Data>
    </>
  );
}
