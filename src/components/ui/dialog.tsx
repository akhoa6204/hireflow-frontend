import { useToasts } from "./ToastProvider";
import { useEffect, useId, useRef, type ReactNode } from "react";

export function Dialog({
  open,
  onClose,
  title,
  children,
  actions,
  className,
  size = "default",
  dividers = true,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  actions?: ReactNode;
  className?: string;
  size?: "default" | "wide";
  dividers?: boolean;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const registerDialog = useToasts()?.registerDialog;

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (!open) {
      if (element.open) element.close();
      return;
    }
    if (!element.open) element.showModal();
    return registerDialog?.(element);
  }, [open, registerDialog]);

  return (
    <dialog
      ref={dialog}
      className={`${size === "wide" ? "[width:min(calc(100%_-_2rem),_56rem)]" : "[width:min(100%_-_2rem,_30rem)]"} [max-height:calc(100dvh_-_2rem)] p-6 border border-line rounded-panel bg-surface text-ink [box-shadow:0_24px_75px_#1026374d] backdrop:bg-[#10263780] ${className ?? ""}`}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClose={(event) => {
        if (open && !event.currentTarget.open) onClose();
      }}
    >
      <h2
        id={titleId}
        className={`text-[1.125rem] [letter-spacing:-0.018em] ${dividers ? "m-0 pb-4" : "[margin:0_0_1rem]"}`}
      >
        {title}
      </h2>
      <div
        className={`text-muted ${dividers ? "-mx-6 border-t border-line px-6 pt-4" : ""}`}
      >
        {children}
      </div>
      {actions && (
        <footer
          className={`flex flex-wrap justify-end gap-[0.65rem] ${dividers ? "-mx-6 mt-4 border-t border-line px-6 pt-4" : "mt-6"}`}
        >
          {actions}
        </footer>
      )}
    </dialog>
  );
}
