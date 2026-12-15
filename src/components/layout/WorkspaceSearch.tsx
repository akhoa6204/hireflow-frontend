import { useEffect, useRef, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { WorkspaceIcon } from "./WorkspaceIcon";

function SearchIcon() {
  return (
    <svg aria-hidden="true" className="size-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  );
}

export function WorkspaceSearch({ onNavigate }: { onNavigate: () => void }) {
  const navigate = useNavigate();
  const input = useRef<HTMLInputElement>(null);
  const [value, setValue] = useState("");
  const [open, setOpen] = useState(false);

  useEffect(() => {
    function focus(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen(true);
        requestAnimationFrame(() => input.current?.focus());
      }
    }
    document.addEventListener("keydown", focus);
    return () => document.removeEventListener("keydown", focus);
  }, []);

  function submit(event: FormEvent) {
    event.preventDefault();
    const term = value.trim();
    if (!term) return;
    onNavigate();
    setOpen(false);
    navigate(`/applications?search=${encodeURIComponent(term)}`);
  }

  return (
    <>
      <button
        type="button"
        aria-label="Tìm kiếm"
        aria-expanded={open}
        aria-controls="workspace-search"
        className="grid size-9 cursor-pointer place-items-center border border-line bg-surface p-0 text-ink hover:border-accent focus-visible:outline-2 focus-visible:outline-accent md:hidden"
        onClick={() => {
          setOpen((current) => !current);
          requestAnimationFrame(() => input.current?.focus());
        }}
      >
        {open ? <WorkspaceIcon name="close" /> : <SearchIcon />}
      </button>
      <form
        id="workspace-search"
        role="search"
        onSubmit={submit}
        className={`${open ? "flex" : "hidden"} absolute inset-x-0 top-full border-b border-line bg-surface p-3 md:static md:flex md:w-full md:max-w-sm md:border-0 md:bg-transparent md:p-0`}
      >
        <label className="flex h-9 w-full items-center gap-2 border border-line bg-canvas px-3 text-muted focus-within:border-accent">
          <SearchIcon />
          <span className="sr-only">Tìm ứng viên theo tên hoặc email</span>
          <input
            ref={input}
            type="search"
            value={value}
            onChange={(event) => setValue(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Escape") setOpen(false);
            }}
            placeholder="Tìm ứng viên theo tên, email…"
            className="min-w-0 flex-1 border-0 bg-transparent text-sm text-ink outline-none"
          />
          <kbd className="hidden border border-line bg-surface px-1.5 font-mono text-[11px] text-muted lg:inline">Ctrl K</kbd>
        </label>
      </form>
    </>
  );
}
