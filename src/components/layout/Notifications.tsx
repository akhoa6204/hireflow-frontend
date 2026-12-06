import { useEffect, useId, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Button, Data } from "../ui";
import { useData } from "../../hooks/useRequests";
import { fmt, list } from "../../lib/format";

export function Notifications({
  userId,
  onOpen,
}: {
  userId: string;
  onOpen: () => void;
}) {
  const storageKey = `hireflow:notifications-read:${userId}`;
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const menuId = useId();
  useEffect(() => {
    if (!open) return;
    function dismiss(event: PointerEvent) {
      if (event.target instanceof Node && !root.current?.contains(event.target))
        setOpen(false);
    }
    document.addEventListener("pointerdown", dismiss);
    return () => document.removeEventListener("pointerdown", dismiss);
  }, [open]);
  const [seen, setSeen] = useState(() => {
    try {
      const saved: unknown = JSON.parse(
        localStorage.getItem(storageKey) ?? "[]",
      );
      return new Set(
        Array.isArray(saved)
          ? saved.filter((id): id is string => typeof id === "string")
          : [],
      );
    } catch {
      return new Set<string>();
    }
  });
  const query = useData("/notifications", true, 30_000);
  const notifications = list(query.data);
  const count = notifications.filter((item) => !seen.has(item.id)).length;

  function markRead(ids: string[]) {
    const next = new Set([...seen, ...ids]);
    setSeen(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify([...next].slice(-500)));
    } catch {
      // Read status is still available until the page closes.
    }
  }

  return (
    <div
      ref={root}
      className="relative"
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") setOpen(true);
      }}
      onPointerLeave={(event) => {
        if (
          event.pointerType === "mouse" &&
          !event.currentTarget
            .querySelector("section")
            ?.contains(document.activeElement)
        )
          setOpen(false);
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          event.stopPropagation();
          root.current?.querySelector("button")?.focus();
          setOpen(false);
        }
      }}
    >
      <Button
        type="button"
        variant="secondary"
        className="relative grid size-9 min-h-0 place-items-center p-0!"
        aria-label={count ? `Thông báo, ${count} chưa đọc` : "Thông báo"}
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        onClick={() => {
          onOpen();
          setOpen((value) => !value);
        }}
      >
        <svg
          aria-hidden="true"
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21a2 2 0 0 0 4 0" />
        </svg>
        {count > 0 && (
          <span
            aria-hidden="true"
            className="absolute -right-2 -top-2 rounded-full bg-accent px-1.5 text-[10px] leading-4 text-white"
          >
            {count > 99 ? "99+" : count}
          </span>
        )}
      </Button>
      {open && (
        <div className="fixed inset-x-3 top-12 z-40 pt-3 sm:absolute sm:inset-x-auto sm:right-0 sm:top-full sm:w-md">
          <section
            id={menuId}
            aria-label="Thông báo"
            className="rounded-xl border border-line bg-surface p-3 shadow-lg sm:p-4"
          >
            <h2 className="m-0 mb-3 text-base font-bold text-ink">Thông báo</h2>
            <Data q={query}>
              {() =>
                notifications.length ? (
                  <>
                    {count > 0 && (
                      <Button
                        type="button"
                        variant="secondary"
                        className="mb-3"
                        onClick={() =>
                          markRead(notifications.map((item) => item.id))
                        }
                      >
                        Đánh dấu tất cả đã đọc
                      </Button>
                    )}
                    <ul
                      className="m-0 grid max-h-[calc(100dvh-10rem)] list-none gap-2 overflow-auto overscroll-contain p-0 sm:max-h-[min(34rem,calc(100dvh-10rem))]"
                      tabIndex={0}
                      aria-label="Danh sách thông báo"
                    >
                      {notifications.map((item) => (
                        <li key={item.id}>
                          <Link
                            to={item.href}
                            onClick={() => {
                              markRead([item.id]);
                              setOpen(false);
                            }}
                            className={`block wrap-break-word rounded-lg border border-line p-3 text-ink no-underline hover:border-accent ${seen.has(item.id) ? "bg-surface" : "bg-accent-soft"}`}
                          >
                            <strong className="block text-sm">
                              {item.title}
                              {!seen.has(item.id) && (
                                <span className="sr-only"> · Chưa đọc</span>
                              )}
                            </strong>
                            <span
                              className="line-clamp-2 text-sm"
                              title={item.detail}
                            >
                              {item.detail}
                            </span>
                            <span className="text-xs text-muted">
                              {fmt(item.at)}
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </>
                ) : (
                  <p className="text-sm text-muted">Chưa có thông báo.</p>
                )
              }
            </Data>
          </section>
        </div>
      )}
    </div>
  );
}
