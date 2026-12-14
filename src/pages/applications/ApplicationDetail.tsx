import { useId, useState, type ReactNode } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useApplicationDetail } from "./useApplicationDetail";
import { CandidateInterviewForm } from "./CandidateInterviewForm";
import { CandidateProposals } from "./CandidateProposals";
import { CandidateCustomAnswers } from "./CandidateCustomAnswers";
import { ApplicationEmail } from "./ApplicationEmail";
import { CandidateActivity } from "./CandidateActivity";
import { CandidateScorecard } from "./CandidateScorecard";
import { CandidateSidebar } from "./CandidateSidebar";
import { StageStepper } from "./StageStepper";
import { date, initials } from "./candidate-format";
import { Eyebrow } from "../../components/erp";
import { displayLabel } from "../../lib/labels";
import type { Row } from "../../services/types";
import { ManualApplication } from "./manual-application";
import { stageLabels } from "./stages";
import { api } from "../../services/http";
import { list } from "../../lib/format";
import { Button, Data, Dialog, Textarea } from "../../components/ui";
import { ConfirmActionDialog } from "../../components/ui/ConfirmActionDialog";
import { WorkspaceIcon } from "../../components/layout/WorkspaceIcon";

function HeaderButton({
  label,
  icon,
  disabled,
  expanded,
  onClick,
}: {
  label: string;
  icon: string;
  disabled?: boolean;
  expanded?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-expanded={expanded}
      disabled={disabled}
      className="inline-grid size-9 cursor-pointer place-items-center border border-solid border-line bg-white text-ink hover:bg-canvas focus-visible:outline-2 focus-visible:outline-accent disabled:opacity-50"
      onClick={onClick}
    >
      <WorkspaceIcon name={icon} />
    </button>
  );
}

function CandidateEditor() {
  const navigate = useNavigate();
  const model = useApplicationDetail();
  const {
    q,
    a,
    mode,
    setMode,
    reviewProposal,
    scheduleInterview,
    getPermissions,
    email,
    pipeline,
  } = model;
  const [dialog, setDialog] = useState<
    "email" | "interview" | "note" | "removeTalent" | "exit"
  >();
  const [actionsOpen, setActionsOpen] = useState(false);
  const noteFormId = useId();
  const [note, setNote] = useState("");
  const closeDialog = () => {
    if (!a.busy) setDialog(undefined);
  };

  return (
    <Data q={q}>
      {(r) => {
        const {
          isLead,
          edit,
          transferOptions,
          latestAnswers,
          showRecruitmentActions,
        } = getPermissions(r);
        const inTalentPool =
          r.talent &&
          !r.talent.revokedAt &&
          new Date(r.talent.expiresAt).getTime() > Date.now();
        const canContactTalent = !model.readOnly && r.status === "REJECTED" && inTalentPool;
        const candidateActions = [
          ...(edit && r.status === "INTERVIEW"
            ? [{ label: "Đặt lịch phỏng vấn", dialog: "interview" as const }]
            : []),
          { label: "Tạo email", dialog: "email" as const },
          ...(edit ? [{ label: "Thêm ghi chú", dialog: "note" as const }] : []),
          ...(edit && r.status === "REJECTED" && !inTalentPool
            ? [
                {
                  label: "Lưu vào danh sách tiềm năng",
                  dialog: "talent" as const,
                },
              ]
            : []),
          ...(canContactTalent
            ? [
                {
                  label: "Gỡ khỏi danh sách tiềm năng",
                  dialog: "removeTalent" as const,
                },
              ]
            : []),
        ];
        const actions: ReactNode = (
          <>
            {edit && model.dirty && (
              <HeaderButton
                label="Lưu thay đổi"
                icon="save"
                disabled={a.busy}
                onClick={model.saveChanges}
              />
            )}
            {model.groupId && !model.dirty && (
              <HeaderButton
                label="Thêm hồ sơ mới"
                icon="add"
                disabled={a.busy}
                onClick={() => navigate("/applications/new")}
              />
            )}
            <HeaderButton
              label="Thoát về danh sách ứng viên"
              icon="logout"
              disabled={a.busy}
              onClick={() =>
                model.dirty ? setDialog("exit") : navigate("/applications")
              }
            />
            {(edit || canContactTalent) && (
              <div
                className="relative"
                onBlur={(event) => {
                  if (!event.currentTarget.contains(event.relatedTarget))
                    setActionsOpen(false);
                }}
                onKeyDown={(event) => {
                  if (event.key !== "Escape" || !actionsOpen) return;
                  event.stopPropagation();
                  setActionsOpen(false);
                  event.currentTarget.querySelector("button")?.focus();
                }}
              >
                <HeaderButton
                  label="Thao tác ứng viên"
                  icon="more"
                  disabled={a.busy}
                  expanded={actionsOpen}
                  onClick={() => setActionsOpen((open) => !open)}
                />
                {actionsOpen && (
                  <div className="absolute start-0 top-full z-10 mt-1 w-56 rounded-lg border border-line bg-surface p-1 shadow-lg">
                    {candidateActions.map(({ label, dialog }) => (
                      <button
                        key={dialog}
                        type="button"
                        className="block w-full rounded border-0 bg-transparent px-3 py-2 text-left text-sm text-ink hover:bg-accent-soft focus-visible:outline-2 focus-visible:outline-accent"
                        onClick={() => {
                          if (dialog === "note") setNote("");
                          setActionsOpen(false);
                          if (dialog === "talent") {
                            void a.run(() =>
                              api(
                                `/applications/${r.id}/talent-pool`,
                                "POST",
                                {},
                              ),
                            );
                            return;
                          }
                          setDialog(dialog);
                        }}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
            {r.status === "REJECTED" && inTalentPool && (
              <span className="rounded-full bg-accent-soft px-2 py-1 text-xs font-medium text-accent">
                Tiềm năng
              </span>
            )}
          </>
        );

        const interviewers = list(r.schedule).reduce(
          (sum: number, interview: Row) => sum + list(interview.attendees).filter((person: Row) => person.type === "INTERVIEWER").length,
          0,
        );
        const canReject = edit && pipeline.options.includes("REJECTED");
        return (
          <div className="grid gap-5">
            <header className="flex flex-wrap items-start justify-between gap-4 border-b border-accent pb-5">
              <div className="flex min-w-0 items-start gap-4">
                <span aria-hidden="true" className="hidden size-14 shrink-0 place-items-center bg-slate-100 font-mono text-lg font-bold text-ink sm:grid">
                  {initials(r.candidate?.fullName)}
                </span>
                <div className="min-w-0">
                  <Eyebrow>Hồ sơ ứng viên · {stageLabels[r.status]}</Eyebrow>
                  <h1 className="m-0 mt-1 break-words text-2xl font-bold tracking-tight text-ink sm:text-3xl">{r.candidate?.fullName}</h1>
                  <p className="m-0 mt-1 text-sm text-ink">
                    <strong>{r.job?.title}</strong> · {r.job?.code}
                    <span className="text-muted"> · Nguồn: {displayLabel(list(r.intakes).at(-1)?.source ?? "MANUAL")}</span>
                  </p>
                  <p className="m-0 text-sm text-muted">
                    Nộp {date(r.createdAt)} · Phụ trách: {r.owner?.fullName ?? "—"}
                    {r.status === "REJECTED" && inTalentPool && <span className="ml-2 bg-accent-soft px-2 py-0.5 text-xs font-semibold text-accent">Tiềm năng</span>}
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-2">{actions}</div>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                {(edit || canContactTalent) && (
                  <button type="button" disabled={a.busy} onClick={() => setDialog("email")} className="min-h-10 border border-solid border-line bg-white px-4 text-sm font-semibold text-ink hover:bg-canvas">
                    Gửi email
                  </button>
                )}
                {edit && r.status === "INTERVIEW" && (
                  <button type="button" disabled={a.busy} onClick={() => setDialog("interview")} className="min-h-10 border border-solid border-line bg-white px-4 text-sm font-semibold text-ink hover:bg-canvas">
                    Đặt lịch phỏng vấn
                  </button>
                )}
                {canReject && (
                  <button type="button" disabled={a.busy} onClick={() => pipeline.setTarget(pipeline.target === "REJECTED" ? "" : "REJECTED")} aria-pressed={pipeline.target === "REJECTED"} className="min-h-10 border border-solid border-red-300 bg-white px-4 text-sm font-semibold text-red-700 hover:bg-red-50 aria-pressed:bg-red-50">
                    Từ chối
                  </button>
                )}
                {edit && model.dirty && (
                  <button type="button" disabled={a.busy} onClick={model.saveChanges} className="min-h-10 border-0 bg-accent px-4 text-sm font-semibold text-white hover:bg-accent-hover disabled:opacity-60">
                    Lưu thay đổi
                  </button>
                )}
              </div>
            </header>
            <StageStepper
              application={r}
              available={edit ? pipeline.options : []}
              target={pipeline.target}
              onSelect={(stage) => {
                if (!a.busy) pipeline.setTarget(stage === pipeline.target ? "" : stage);
              }}
            />
            {pipeline.target && (
              <div className="grid gap-3 border border-accent bg-white px-4 py-3">
                <p className="m-0 text-sm text-muted" role="status">
                  {pipeline.isProposal ? (
                    "Sẽ gửi đề nghị tuyển dụng để trưởng nhóm duyệt khi lưu."
                  ) : (
                    <>Sẽ chuyển sang <strong>{stageLabels[pipeline.target]}</strong> khi lưu.</>
                  )}
                </p>
                <label className="grid gap-1 text-sm font-semibold">
                  {pipeline.isProposal ? "Ghi chú đề nghị (tùy chọn)" : "Ghi chú chuyển giai đoạn (tùy chọn)"}
                  <Textarea rows={2} maxLength={2000} disabled={a.busy}
                    value={pipeline.transitionNote}
                    onChange={(event) => pipeline.setTransitionNote(event.target.value)} />
                </label>
              </div>
            )}
            <div className="grid gap-8 lg:grid-cols-[17rem_minmax(0,1fr)] xl:grid-cols-[17rem_minmax(0,1fr)_19rem]">
              <CandidateSidebar r={r} edit={edit} busy={a.busy} model={model} transferOptions={transferOptions}>
                {latestAnswers.size > 0 && <CandidateCustomAnswers answers={latestAnswers} />}
              </CandidateSidebar>
              <CandidateActivity
                r={r}
                canNote={edit}
                busy={a.busy}
                onNote={model.addNote}
                onEmail={edit || canContactTalent ? () => setDialog("email") : undefined}
              />
              <div className="grid content-start gap-6 lg:col-span-2 xl:col-span-1">
                {showRecruitmentActions && (
                  <CandidateProposals
                    proposals={list(r.proposals)}
                    applicationStatus={r.status}
                    isLead={isLead}
                    busy={a.busy}
                    reviewProposal={reviewProposal}
                  />
                )}
                <CandidateScorecard interviews={list(r.interviews)} interviewers={interviewers} />
              </div>
            </div>

            {dialog === "interview" && edit && r.status === "INTERVIEW" && (
              <CandidateInterviewForm
                mode={mode}
                setMode={setMode}
                busy={a.busy}
                onClose={closeDialog}
                templates={list(email.templates.data)}
                scheduleInterview={async (event) => {
                  if (await scheduleInterview(event)) setDialog(undefined);
                }}
              />
            )}
            {dialog === "email" && (edit || canContactTalent) && (
              <ApplicationEmail
                email={email}
                busy={a.busy}
                onClose={closeDialog}
              />
            )}
            {dialog === "note" && edit && (
              <Dialog
                open
                title="Thêm ghi chú"
                onClose={closeDialog}
                actions={
                  <>
                    <Button
                      type="button"
                      variant="secondary"
                      disabled={a.busy}
                      onClick={closeDialog}
                    >
                      Đóng
                    </Button>
                    <Button
                      type="submit"
                      form={noteFormId}
                      disabled={a.busy || !note.trim()}
                    >
                      Lưu ghi chú
                    </Button>
                  </>
                }
              >
                <form
                  id={noteFormId}
                  className="grid gap-3"
                  onSubmit={async (event) => {
                    event.preventDefault();
                    if (await model.addNote(note)) setDialog(undefined);
                  }}
                >
                  <label className="grid gap-1 text-sm font-semibold">
                    Ghi chú cho giai đoạn {stageLabels[r.status]}
                    <Textarea
                      value={note}
                      onChange={(event) => setNote(event.target.value)}
                      autoFocus
                      required
                      maxLength={2000}
                      rows={4}
                    />
                  </label>
                </form>
              </Dialog>
            )}
            {dialog === "removeTalent" && canContactTalent && (
              <ConfirmActionDialog
                open
                title="Gỡ khỏi danh sách tiềm năng?"
                confirmLabel="Gỡ khỏi danh sách"
                danger
                autoFocusCancel
                busy={a.busy}
                onClose={closeDialog}
                onConfirm={async () => {
                  if (a.busy) return;
                  const removed = await a.run(() =>
                    api(`/talent-pool/${r.talent.id}/revoke`, "POST"),
                  );
                  if (removed) setDialog(undefined);
                }}
              >
                Hồ sơ ứng tuyển vẫn có thể xem trong danh sách ứng viên.
              </ConfirmActionDialog>
            )}
            <ConfirmActionDialog
              open={dialog === "exit"}
              title="Bỏ thay đổi chưa lưu?"
              confirmLabel="Bỏ thay đổi và thoát"
              danger
              autoFocusCancel
              onClose={closeDialog}
              onConfirm={() => navigate("/applications")}
            >
              Các chỉnh sửa chưa lưu sẽ bị mất khi bạn quay về danh sách ứng
              viên.
            </ConfirmActionDialog>
          </div>
        );
      }}
    </Data>
  );
}

export function ApplicationDetail() {
  const { id } = useParams();
  return id === "new" ? <ManualApplication /> : <CandidateEditor key={id} />;
}
