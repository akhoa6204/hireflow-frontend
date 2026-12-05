import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Button, Dialog, Field, Pagination } from "./ui";

type Option = [string, string];

const localPageSize = 8;

export function SearchableOptionPicker({
  label,
  name,
  options,
  selected,
  onSelect,
  onSearch,
  page: remotePage,
  pages: remotePages,
  onPageChange,
  error = false,
  disabled = false,
}: {
  label: string;
  name: string;
  options: Option[];
  selected: Option | null;
  onSelect: (option: Option | null) => void;
  onSearch?: (query: string) => void;
  page?: number;
  pages?: number;
  onPageChange?: (page: number) => void;
  error?: boolean;
  disabled?: boolean;
}) {
  const [query, setQuery] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [localPage, setLocalPage] = useState(1);
  const root = useRef<HTMLDivElement>(null);
  const remote = Boolean(onSearch);
  const filtered = remote
    ? options
    : options.filter(([, text]) =>
        text.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()),
      );
  const page = remote ? (remotePage ?? 1) : localPage;
  const pages = remote
    ? (remotePages ?? 1)
    : Math.max(1, Math.ceil(filtered.length / localPageSize));
  const pageOptions = remote
    ? filtered
    : filtered.slice((page - 1) * localPageSize, page * localPageSize);

  useEffect(() => {
    if (!dropdownOpen) return;
    function closeOutside(event: PointerEvent) {
      if (!root.current?.contains(event.target as Node)) setDropdownOpen(false);
    }
    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, [dropdownOpen]);

  function search(value: string) {
    setQuery(value);
    if (!dialogOpen) onSelect(null);
    setLocalPage(1);
    onSearch?.(value);
    setDropdownOpen(!dialogOpen);
  }

  function select(option: Option) {
    onSelect(option);
    setDialogOpen(false);
    setDropdownOpen(false);
    setQuery("");
    setLocalPage(1);
    onSearch?.("");
  }

  function changePage(next: number) {
    if (remote) onPageChange?.(next);
    else setLocalPage(next);
  }

  function parts(text: string) {
    const separator = text.indexOf(" · ");
    return separator < 0
      ? ["", text]
      : [text.slice(0, separator), text.slice(separator + 3)];
  }

  return (
    <div ref={root} className="relative grid gap-2">
      <Field
        label={label}
        type="search"
        value={selected?.[1] ?? query}
        placeholder="Tìm theo tên hoặc mã vị trí"
        required={false}
        maxLength={120}
        disabled={disabled}
        autoComplete="off"
        onFocus={(event) => {
          setDropdownOpen(true);
          if (selected) event.currentTarget.select();
        }}
        onChange={search}
      />
      <input type="hidden" name={name} value={selected?.[0] ?? ""} />
      {dropdownOpen && !dialogOpen && !disabled && (
        <div className="absolute inset-x-0 top-full z-20 mt-1 max-h-72 overflow-y-auto rounded-lg border border-line bg-white py-1 shadow-[0_12px_30px_#10263724]">
          {pageOptions.slice(0, 5).map((option) => (
            <button
              key={option[0]}
              type="button"
              className="flex w-full items-center gap-2 border-0 bg-transparent px-3 py-2 text-left text-sm text-ink hover:bg-[#eef7f5] focus-visible:bg-[#eef7f5] focus-visible:outline-2 focus-visible:outline-accent"
              onClick={() => select(option)}
            >
              {parts(option[1])[0] && (
                <span className="shrink-0 text-xs text-muted">
                  {parts(option[1])[0]}
                </span>
              )}
              <span className="truncate">{parts(option[1])[1]}</span>
            </button>
          ))}
          {error && (
            <p role="alert" className="m-0 px-3 py-2 text-sm">
              Không tải được vị trí tuyển dụng.
            </p>
          )}
          {!error && pageOptions.length === 0 && (
            <p className="m-0 px-3 py-2 text-sm text-muted">
              Không tìm thấy vị trí phù hợp.
            </p>
          )}
          {(pageOptions.length > 5 || pages > 1) && (
            <button
              type="button"
              className="block w-full border-0 border-t border-line bg-transparent px-3 py-2 text-left text-sm font-semibold text-accent hover:bg-[#eef7f5] focus-visible:outline-2 focus-visible:outline-accent"
              onClick={() => {
                setDropdownOpen(false);
                setDialogOpen(true);
              }}
            >
              Tìm thêm…
            </button>
          )}
        </div>
      )}
      {dialogOpen &&
        createPortal(
          <Dialog
            open
            onClose={() => setDialogOpen(false)}
            title={`Chọn ${label.toLocaleLowerCase()}`}
            size="wide"
            actions={
              <Button
                type="button"
                variant="secondary"
                onClick={() => setDialogOpen(false)}
              >
                Đóng
              </Button>
            }
          >
            <div className="grid gap-3">
              <Field
                label="Tìm kiếm"
                type="search"
                value={query}
                placeholder="Tên hoặc mã vị trí"
                required={false}
                maxLength={120}
                onChange={search}
              />
              {error && <p role="alert">Không tải được vị trí tuyển dụng.</p>}
              {!error && pageOptions.length === 0 && (
                <p>Không tìm thấy vị trí phù hợp.</p>
              )}
              {!error && pageOptions.length > 0 && (
                <div className="max-h-[45dvh] overflow-y-auto rounded-lg border border-line">
                  <div className="grid grid-cols-[minmax(0,7rem)_minmax(0,1fr)] gap-3 border-b border-line bg-[#f5f8fa] px-3 py-2 text-xs font-semibold text-muted">
                    <span>Mã</span>
                    <span>Vị trí</span>
                  </div>
                  {pageOptions.map((option) => (
                    <button
                      key={option[0]}
                      type="button"
                      className="grid w-full grid-cols-[minmax(0,7rem)_minmax(0,1fr)] gap-3 border-0 border-b border-line bg-white px-3 py-2.5 text-left text-sm text-ink last:border-b-0 hover:bg-[#eef7f5] focus-visible:bg-[#eef7f5] focus-visible:outline-2 focus-visible:outline-accent"
                      onClick={() => select(option)}
                    >
                      <span className="break-words text-muted">
                        {parts(option[1])[0]}
                      </span>
                      <span>{parts(option[1])[1]}</span>
                    </button>
                  ))}
                </div>
              )}
              {pages > 1 && (
                <Pagination page={page} pages={pages} onChange={changePage} />
              )}
            </div>
          </Dialog>,
          document.body,
        )}
    </div>
  );
}
