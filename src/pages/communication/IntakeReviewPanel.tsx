import { IntakeContent } from "./IntakeContent";
import { list } from "../../lib/format";
import { displayLabel } from "../../lib/labels";
import { Button, Pill, Select } from "../../components/ui";
import { EmptyRow, Section } from "../../components/erp";
import { intakeTitle } from "./IntakeQueuePanel";
import { DocumentActions } from "../applications/document-actions";
import { AttachmentActions } from "./attachment-actions";

import type { useInboxReview } from "./useInboxReview";

export function IntakeReviewPanel({ model }: { model: ReturnType<typeof useInboxReview> }) {
  const {
    a,
    r,
    options,
    preferredJob,
    needsRetry,
    attachments,
    preferredAttachment,
    approve,
    ignore,
    loadCv,
  } = model;

  return (
    <Section title="Chi tiết tiếp nhận">
      <div className="pt-4">
      {r ? (
        <>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <h3 className="m-0 text-xl font-bold tracking-tight text-ink">{intakeTitle(r)}</h3>
              <p className="m-0 mt-1 text-sm text-muted">
                {displayLabel(r.source)}
                {r.payload?.subject && intakeTitle(r) !== r.payload.subject ? ` · ${r.payload.subject}` : ""}
              </p>
            </div>
            <Pill v={r.status} />
          </div>
          {r.errorCode && (
            <p className="my-2 text-sm text-muted">
              Mã lỗi tiếp nhận: {r.errorCode}
            </p>
          )}
          <IntakeContent receipt={r} />
          {r.source === "GOOGLE_FORMS" && r.payload?.cv?.fileId && (
            <section
              aria-label="CV từ Google Forms"
              className="my-4 grid gap-2"
            >
              <span className="text-sm">{r.payload.cv.fileName}</span>
              <DocumentActions
                id={r.id}
                fileName={r.payload.cv.fileName || "CV"}
                mimeType={
                  r.payload.cv.fileName?.toLowerCase().endsWith(".pdf")
                    ? "application/pdf"
                    : "application/octet-stream"
                }
                load={loadCv}
              />
            </section>
          )}
          {attachments.length > 0 && (
            <section aria-label="CV đính kèm" className="my-4 grid gap-2">
              <h4 className="m-0 text-sm">CV đính kèm</h4>
              {attachments.map((attachment, index) => (
                <div
                  key={index}
                  className="grid gap-1 text-sm text-muted"
                >
                  <span className="wrap-anywhere">
                    {attachment.filename}
                  </span>
                  {r.emailMessage.attachmentAccess && (
                    <AttachmentActions
                      messageId={r.emailMessage.id}
                      filename={attachment.filename}
                      index={index}
                    />
                  )}
                </div>
              ))}
            </section>
          )}
          {["PENDING_REVIEW", "EXCEPTION", "RETRY"].includes(
            r.status,
          ) && (
              <form
                key={r.id}
                onSubmit={approve}
                className="mt-5 grid gap-4 border-t border-accent pt-4"
              >
                <p className="m-0 text-sm">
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
                  <Select
                    label="Chọn tệp CV"
                    name="attachmentIndex"
                    options={attachments.map((attachment, index) => [
                      String(index),
                      attachment.filename,
                    ])}
                    defaultValue={preferredAttachment}
                  />
                )}
                <div className="flex items-center gap-[0.6rem] flex-wrap m-[0.65rem_0_1rem]">
                  <Button type="submit" disabled={a.busy}>
                    {needsRetry ? "Thử tiếp nhận lại" : "Duyệt hồ sơ"}
                  </Button>
                  <Button
                    type="button"
                    variant="danger"
                    disabled={a.busy}
                    onClick={ignore}
                  >
                    Bỏ qua
                  </Button>
                </div>
              </form>
            )}
        </>
      ) : (
        <EmptyRow>Chọn một hồ sơ ở danh sách để xem chi tiết và duyệt.</EmptyRow>
      )}
      </div>
    </Section>
  );
}
