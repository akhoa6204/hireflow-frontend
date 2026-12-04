import { useToasts } from "../../components/ui/ToastProvider";
import { useEffect, useState } from "react";
import { Button, Dialog } from "../../components/ui";
import { downloadDocument } from "../../services/http";

export function DocumentActions({
  id,
  fileName,
  mimeType,
  load,
}: {
  id: string;
  fileName: string;
  mimeType: string;
  load?: (preview: boolean) => Promise<Blob>;
}) {
  const [preview, setPreview] = useState<string>();
  const [busy, setBusy] = useState(false);
  const toasts = useToasts();
  useEffect(() => {
    if (preview) return () => URL.revokeObjectURL(preview);
  }, [preview]);

  async function open(asPreview: boolean) {
    setBusy(true);
    try {
      const blob = await (load
        ? load(asPreview)
        : downloadDocument(id, asPreview));
      const url = URL.createObjectURL(blob);
      if (asPreview) setPreview(url);
      else {
        const anchor = document.createElement("a");
        anchor.href = url;
        anchor.download = fileName;
        anchor.click();
        window.setTimeout(() => URL.revokeObjectURL(url), 1_000);
      }
    } catch (issue) {
      toasts?.notify("error", issue instanceof Error ? issue.message : "Không thể mở CV.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <div className="flex flex-wrap gap-2">
        {mimeType === "application/pdf" && (
          <Button
            type="button"
            variant="secondary"
            disabled={busy}
            onClick={() => void open(true)}
          >
            Xem PDF
          </Button>
        )}
        <Button
          type="button"
          variant="secondary"
          disabled={busy}
          onClick={() => void open(false)}
        >
          Tải CV
        </Button>
      </div>
      <Dialog
        title={fileName}
        open={Boolean(preview)}
        className="w-[min(95vw,56rem)]!"
        onClose={() => setPreview(undefined)}
        actions={
          <Button
            type="button"
            variant="secondary"
            onClick={() => setPreview(undefined)}
          >
            Đóng
          </Button>
        }
      >
        {preview && (
          <iframe
            className="h-[60dvh] w-full border border-line"
            title={fileName}
            src={preview}
          />
        )}
      </Dialog>
    </>
  );
}
