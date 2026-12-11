const cell =
  "inline-flex min-h-8 min-w-8 items-center justify-center border-y-0 border-r-0 border-l border-solid border-line bg-white px-2.5 text-sm font-semibold tabular-nums text-ink first:border-l-0 hover:bg-canvas focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent disabled:cursor-not-allowed disabled:text-muted disabled:hover:bg-white aria-[current=page]:bg-ink aria-[current=page]:text-white";

export function Pagination({
  page,
  pages,
  onChange,
}: {
  page: number;
  pages: number;
  onChange: (page: number) => void;
}) {
  if (pages < 1) return null;
  const visible = [
    ...new Set(
      [1, page - 1, page, page + 1, pages].filter(
        (value) => value >= 1 && value <= pages,
      ),
    ),
  ].sort((a, b) => a - b);
  return (
    <nav aria-label="Phân trang" className="flex">
      <div className="inline-flex border border-solid border-line">
        <button
          type="button"
          className={cell}
          disabled={page <= 1}
          onClick={() => onChange(page - 1)}
        >
          ‹ Trước
        </button>
        {visible.flatMap((value, index) => [
          ...(index > 0 && value - visible[index - 1] > 1
            ? [
                <span
                  key={`gap-${value}`}
                  aria-hidden="true"
                  className="inline-flex min-w-8 items-center justify-center border-l border-solid border-line text-sm text-muted"
                >
                  …
                </span>,
              ]
            : []),
          <button
            key={value}
            type="button"
            className={cell}
            aria-current={page === value ? "page" : undefined}
            aria-label={`Trang ${value}`}
            onClick={() => onChange(value)}
          >
            {value}
          </button>,
        ])}
        <button
          type="button"
          className={cell}
          disabled={page >= pages}
          onClick={() => onChange(page + 1)}
        >
          Sau ›
        </button>
      </div>
    </nav>
  );
}
