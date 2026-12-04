import { Button } from "./button";
import { ButtonGroup } from "./selection";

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
    <nav aria-label="Phân trang">
      <ButtonGroup>
        <Button
          type="button"
          variant="secondary"
          disabled={page <= 1}
          onClick={() => onChange(page - 1)}
        >
          Trước
        </Button>
        {visible.map((value, index) => (
          <span className="flex items-center gap-2 flex-wrap" key={value}>
            {index > 0 && value - visible[index - 1] > 1 && (
              <span aria-hidden="true">…</span>
            )}
            <Button
              type="button"
              variant={page === value ? "primary" : "secondary"}
              aria-current={page === value ? "page" : undefined}
              aria-label={`Trang ${value}`}
              onClick={() => onChange(value)}
            >
              {value}
            </Button>
          </span>
        ))}
        <Button
          type="button"
          variant="secondary"
          disabled={page >= pages}
          onClick={() => onChange(page + 1)}
        >
          Sau
        </Button>
      </ButtonGroup>
    </nav>
  );
}
