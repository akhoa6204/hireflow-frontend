const step =
  "inline-flex min-h-8 items-center gap-1 border border-solid border-line bg-white px-3 text-xs font-semibold text-ink hover:bg-canvas focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent disabled:cursor-not-allowed disabled:text-muted disabled:hover:bg-white";

/**
 * Previous/next pager from the ERP mockups: a range summary on the left and
 * two step buttons on the right. Pass `total` to show "Hiển thị a–b trong N";
 * otherwise the left side shows the page position.
 */
export function Pagination({
  page,
  pages,
  onChange,
  total,
  pageSize = 20,
}: {
  page: number;
  pages: number;
  onChange: (page: number) => void;
  total?: number;
  pageSize?: number;
}) {
  if (pages < 1) return null;
  const first = (page - 1) * pageSize + 1;
  const last = typeof total === "number" ? Math.min(page * pageSize, total) : 0;
  return (
    <nav aria-label="Phân trang" className="flex flex-wrap items-center justify-between gap-3">
      <p className="m-0 text-xs text-muted" aria-live="polite">
        {typeof total === "number"
          ? `Hiển thị ${first.toLocaleString("vi-VN")}–${last.toLocaleString("vi-VN")} trong ${total.toLocaleString("vi-VN")}`
          : `Trang ${page} / ${pages}`}
      </p>
      <div className="flex gap-2">
        <button type="button" className={step} disabled={page <= 1} onClick={() => onChange(page - 1)}>
          <span aria-hidden="true">←</span> Trước
        </button>
        <button type="button" className={step} disabled={page >= pages} onClick={() => onChange(page + 1)}>
          Sau <span aria-hidden="true">→</span>
        </button>
      </div>
    </nav>
  );
}
