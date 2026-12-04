import { DocumentActions } from "../applications/document-actions";
import { api } from "../../services/http";

export function AttachmentActions({
  messageId,
  filename,
  index,
}: {
  messageId: string;
  filename: string;
  index: number;
}) {
  return (
    <DocumentActions
      id={messageId}
      fileName={filename}
      mimeType={
        filename.toLowerCase().endsWith(".pdf")
          ? "application/pdf"
          : "application/octet-stream"
      }
      load={(preview) =>
        api<Blob>(
          `/inbox/messages/${encodeURIComponent(messageId)}/attachments/${index}${preview ? "?preview=true" : ""}`,
          "GET",
          undefined,
          true,
          "blob",
        )
      }
    />
  );
}
