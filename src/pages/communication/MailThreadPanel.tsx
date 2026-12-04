import { Link } from "react-router-dom";
import {
  Button,
  Data, Panel,
  Pill
} from "../../components/ui";
import { fmt, list } from "../../lib/format";
import { AttachmentActions } from "./attachment-actions";

import type { useInboxMessages } from "./useInboxMessages";

export function MailThreadPanel({ model }: { model: ReturnType<typeof useInboxMessages> }) {
  const {
    selectedId,
    detail,
    openReply,
  } = model;

  return (
    <Panel title="Hội thoại">
      {selectedId ? (
        <Data q={detail}>
          {(data) => (
            <ol className="m-0 grid list-none gap-4 p-0">
              {list(data.thread).map((message) => (
                <li key={message.id} className="border-b border-line pb-3">
                  <h3 className="m-0 text-base">
                    {message.subject || "(Không tiêu đề)"}
                  </h3>
                  <p className="text-sm text-muted">
                    {message.sender} · {fmt(message.receivedAt)}
                  </p>
                  <Pill v={message.classification} />
                  <p className="whitespace-pre-wrap wrap-anywhere">
                    {message.body || "Không có nội dung dạng văn bản."}
                  </p>
                  {list(message.attachmentMetadata).map(
                    (attachment, index) => (
                      <div className="mb-2 text-sm text-muted" key={index}>
                        {attachment.filename}
                        {data.attachmentAccess && (
                          <AttachmentActions
                            messageId={message.id}
                            filename={attachment.filename}
                            index={index}
                          />
                        )}
                      </div>
                    ),
                  )}
                  {message.applicationId && (
                    <div className="flex items-center gap-3">
                      <Link
                        className="text-accent-hover underline"
                        to={`/applications/${message.applicationId}`}
                      >
                        Hồ sơ liên quan
                      </Link>
                      <Button
                        type="button"
                        variant="secondary"
                        onClick={() => openReply(message)}
                      >
                        Trả lời
                      </Button>
                    </div>
                  )}
                </li>
              ))}
            </ol>
          )}
        </Data>
      ) : (
        <p className="text-muted">Chọn một thư để xem hội thoại.</p>
      )}
    </Panel>
  );
}
