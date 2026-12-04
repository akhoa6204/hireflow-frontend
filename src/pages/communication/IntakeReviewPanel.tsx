import { IntakeContent } from "./IntakeContent";
import { list } from "../../lib/format";
import { displayLabel } from "../../lib/labels";
import { Button, Panel, Pill, Select } from "../../components/ui";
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
    <Panel title="Chi tiết tiếp nhận">
      {r ? (
        <>
          <h3 className="text-[1rem]">
            {r.payload?.subject ||
              r.payload?.person?.fullName ||
              r.payload?.fullName ||
              displayLabel(r.source)}
          </h3>
          <Pill v={r.status} />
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
                className="grid gap-4"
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
        <p className="my-[0.45rem] mx-0 text-muted text-[0.9rem]">
          Chọn một hồ sơ để xem chi tiết.
        </p>
      )}
    </Panel>
  );
}
