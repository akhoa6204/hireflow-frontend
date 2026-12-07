import { useState } from "react";
import { Button } from "../../components/ui";

export function EmailLogoField({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  const [error, setError] = useState("");
  const [reading, setReading] = useState(false);

  async function select(file?: File) {
    if (!file) return;
    setError("");
    if (file.type !== "image/png" || file.size > 64 * 1024) {
      setError("Chọn ảnh PNG không quá 64 KB.");
      return;
    }

    setReading(true);
    try {
      const image = await createImageBitmap(file);
      const { width, height } = image;
      image.close();
      if (width > 1024 || height > 1024)
        throw new Error("Kích thước ảnh tối đa là 1024 × 1024 px.");
      const reader = new FileReader();
      const data = await new Promise<string>((resolve, reject) => {
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(new Error("Không đọc được ảnh PNG."));
        reader.readAsDataURL(file);
      });
      onChange(data.slice("data:image/png;base64,".length));
    } catch (error) {
      setError(error instanceof Error ? error.message : "Không đọc được ảnh PNG.");
    } finally {
      setReading(false);
    }
  }

  return (
    <fieldset className="m-0 min-w-0 rounded-lg border border-line p-3">
      <legend className="px-1 text-sm font-semibold">Logo chữ ký email ứng viên</legend>
      <div className="flex flex-wrap items-center gap-3">
        <img
          src={value ? `data:image/png;base64,${value}` : "/branding/icon-192.png"}
          width={44}
          height={44}
          alt="Xem trước logo chữ ký email"
          className="size-11 rounded border border-line object-contain"
        />
        <input
          type="file"
          accept="image/png,.png"
          aria-label="Chọn logo chữ ký email"
          disabled={reading}
          className="min-w-0 max-w-full text-sm"
          onChange={(event) => {
            void select(event.currentTarget.files?.[0]);
            event.currentTarget.value = "";
          }}
        />
        {value && (
          <Button type="button" variant="secondary" disabled={reading} onClick={() => {
            setError("");
            onChange("");
          }}>
            Dùng logo mặc định
          </Button>
        )}
      </div>
      <p className="mb-0 mt-2 text-xs text-muted">PNG tối đa 64 KB, kích thước tối đa 1024 × 1024 px. Logo áp dụng cho email ứng viên gửi sau khi lưu.</p>
      {error && <p className="mb-0 mt-2 text-sm text-red-700" role="alert">{error}</p>}
    </fieldset>
  );
}
