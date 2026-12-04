import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";

type ToastVariant = "success" | "error";
type ToastMessage = { id: number; variant: ToastVariant; message: string };
type ToastControls = {
  notify: (variant: ToastVariant, message: string) => void;
  registerDialog: (dialog: HTMLDialogElement) => () => void;
};

const ToastContext = createContext<ToastControls | null>(null);

export function useToasts() {
  return useContext(ToastContext);
}

function ToastItem({ item, dismiss }: {
  item: ToastMessage;
  dismiss: (id: number) => void;
}) {
  const isError = item.variant === "error";
  useEffect(() => {
    if (isError) return;
    const timer = window.setTimeout(() => dismiss(item.id), 5000);
    return () => window.clearTimeout(timer);
  }, [dismiss, isError, item.id]);

  return (
    <div
      className={`pointer-events-auto flex items-start gap-3 rounded-xl border bg-surface p-3 text-sm text-ink shadow-lg sm:p-4 ${
        isError ? "border-red-200" : "border-emerald-200"
      }`}
    >
      <div className="min-w-0 flex-1" role={isError ? "alert" : "status"}>
        <strong className={isError ? "text-red-800" : "text-emerald-800"}>
          {isError ? "Thao tác thất bại" : "Thành công"}
        </strong>
        <p className="m-0 mt-1 max-h-32 overflow-auto wrap-anywhere">{item.message}</p>
      </div>
      <button
        type="button"
        aria-label="Đóng thông báo"
        className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-md border-0 bg-transparent text-xl text-muted hover:bg-canvas focus-visible:outline-2 focus-visible:outline-accent"
        onClick={() => dismiss(item.id)}
      >
        <span aria-hidden="true">×</span>
      </button>
    </div>
  );
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const nextId = useRef(0);
  const [items, setItems] = useState<ToastMessage[]>([]);
  const [dialogs, setDialogs] = useState<HTMLDialogElement[]>([]);
  const notify = useCallback((variant: ToastVariant, message: string) => {
    const item = { id: ++nextId.current, variant, message };
    setItems((current) => [
      item,
      ...current.filter((entry) => entry.variant !== variant || entry.message !== message),
    ].slice(0, 4));
  }, []);
  const dismiss = useCallback((id: number) => {
    setItems((current) => current.filter((item) => item.id !== id));
  }, []);
  const registerDialog = useCallback((dialog: HTMLDialogElement) => {
    setDialogs((current) => [...current, dialog]);
    return () => setDialogs((current) => current.filter((item) => item !== dialog));
  }, []);
  const controls = useMemo(() => ({ notify, registerDialog }), [notify, registerDialog]);

  return (
    <ToastContext.Provider value={controls}>
      {children}
      {createPortal(
        <div
          role="region"
          aria-label="Thông báo thao tác"
          className="pointer-events-none fixed inset-x-3 top-[max(0.75rem,env(safe-area-inset-top))] z-[100] grid gap-2 sm:right-4 sm:left-auto sm:w-96"
        >
          {items.map((item) => <ToastItem key={item.id} item={item} dismiss={dismiss} />)}
        </div>,
        dialogs.at(-1) ?? document.body,
      )}
    </ToastContext.Provider>
  );
}
