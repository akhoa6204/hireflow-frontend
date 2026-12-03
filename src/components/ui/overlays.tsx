import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react";
import { createPortal } from "react-dom";
import { Dialog } from "./dialog";
import { IconButton } from "./selection";

export function Portal({
  children,
  container,
}: {
  children: ReactNode;
  container?: Element;
}) {
  return typeof document === "undefined"
    ? null
    : createPortal(children, container ?? document.body);
}

export function Backdrop({
  open,
  children,
}: {
  open: boolean;
  children?: ReactNode;
}) {
  return open ? (
    <Portal>
      <div className="fixed inset-0 z-7 bg-[#10263780] grid place-items-center text-white">{children}</div>
    </Portal>
  ) : null;
}

export function Modal(props: Parameters<typeof Dialog>[0]) {
  return <Dialog {...props} />;
}

export function Drawer({
  edge = "start",
  onClose,
  ...props
}: Omit<Parameters<typeof Dialog>[0], "className"> & {
  edge?: "start" | "end";
}) {
  return (
    <Dialog
      {...props}
      onClose={onClose}
      className={`inset-y-0 my-0 h-dvh max-h-none! w-[min(24rem,92vw)]! rounded-none! ${edge === "start" ? "ms-0 me-auto" : "ms-auto me-0"}`}
      actions={
        props.actions ?? (
          <IconButton label="Đóng ngăn" onClick={onClose}>
            ×
          </IconButton>
        )
      }
    />
  );
}

export function ClickAwayListener({
  children,
  onClickAway,
}: {
  children: ReactNode;
  onClickAway: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    function handle(event: PointerEvent) {
      if (ref.current && !event.composedPath().includes(ref.current))
        onClickAway();
    }
    document.addEventListener("pointerdown", handle);
    return () => document.removeEventListener("pointerdown", handle);
  }, [onClickAway]);
  return <div ref={ref}>{children}</div>;
}

type PopperProps = {
  anchor: RefObject<HTMLElement>;
  open: boolean;
  children: ReactNode;
};

export function Popper({ anchor, open, children }: PopperProps) {
  const content = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState<{ top: number; left: number }>();
  useLayoutEffect(() => {
    if (!open) return;
    function update() {
      const rect = anchor.current?.getBoundingClientRect();
      const box = content.current?.getBoundingClientRect();
      if (!rect || !box) return;
      const left = Math.max(
        8,
        Math.min(rect.left, window.innerWidth - box.width - 8),
      );
      const top =
        rect.bottom + box.height + 8 <= window.innerHeight
          ? rect.bottom + 4
          : Math.max(8, rect.top - box.height - 4);
      setPosition({ top, left });
    }
    update();
    const observer = new ResizeObserver(update);
    if (content.current) observer.observe(content.current);
    if (anchor.current) observer.observe(anchor.current);
    window.addEventListener("resize", update);
    window.addEventListener("scroll", update, true);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", update);
      window.removeEventListener("scroll", update, true);
    };
  }, [anchor, open]);
  return open ? (
    <Portal>
      <div
        ref={content}
        className="fixed z-6 [max-width:calc(100vw_-_1rem)]"
        style={position ?? { visibility: "hidden" }}
      >
        {children}
      </div>
    </Portal>
  ) : null;
}

export function Popover({
  onClose,
  anchor,
  open,
  children,
}: PopperProps & { onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    function pointer(event: PointerEvent) {
      const path = event.composedPath();
      if (
        (!anchor.current || !path.includes(anchor.current)) &&
        (!ref.current || !path.includes(ref.current))
      )
        onClose();
    }
    function keyboard(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
        anchor.current?.focus();
      }
    }
    document.addEventListener("pointerdown", pointer);
    document.addEventListener("keydown", keyboard);
    return () => {
      document.removeEventListener("pointerdown", pointer);
      document.removeEventListener("keydown", keyboard);
    };
  }, [anchor, open, onClose]);
  return (
    <Popper anchor={anchor} open={open}>
      <div ref={ref} className="p-[0.85rem] border border-line rounded-panel bg-surface [box-shadow:0_10px_25px_#1026372c]">
        {children}
      </div>
    </Popper>
  );
}
