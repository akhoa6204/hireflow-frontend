import {
  useEffect, type ReactNode
} from "react";
import { IconButton } from "./selection";

const alertTone = {
  info: "bg-[#e7f2fc] text-[#1a4975]",
  success: "bg-[#e3f5ed] text-[#18573f]",
  warning: "bg-[#fff2d6] text-[#654000]",
  error: "bg-[#ffeeef] text-[#912533]",
} as const;

export function Alert({
  tone = "info",
  children,
}: {
  tone?: "info" | "success" | "warning" | "error";
  children: ReactNode;
}) {
  return (
    <div
      className={`rounded-[0.55rem] in-[.erp]:rounded-none py-[0.65rem] px-[0.85rem] wrap-anywhere ${alertTone[tone]}`}
      role={tone === "error" ? "alert" : "status"}
    >
      {children}
    </div>
  );
}
export function Skeleton({
  width = "100%",
  height = "1rem",
}: {
  width?: string;
  height?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className="inline-block rounded-[0.45rem] bg-line motion-safe:animate-ui-pulse"
      style={{ width, height }}
    />
  );
}
export function CircularProgress({
  label,
  value,
}: {
  label: string;
  value?: number;
}) {
  const progress =
    value === undefined ? undefined : Math.max(0, Math.min(100, value));
  return (
    <span
      role="progressbar"
      aria-label={label}
      aria-valuenow={progress}
      className="inline-flex w-8 text-accent [&_svg]:w-full [&_svg]:[transform:rotate(-90deg)] [&_svg]:fill-none [&_svg]:stroke-current [&_svg]:stroke-3 [&_svg]:[stroke-linecap:round]"
    >
      <svg
        viewBox="0 0 36 36"
        aria-hidden="true"
        className={progress === undefined ? "motion-safe:animate-ui-spin" : undefined}
      >
        <circle cx="18" cy="18" r="15" className="[stroke:var(--color-line)]" />
        <circle
          cx="18"
          cy="18"
          r="15"
          pathLength="100"
          strokeDasharray={`${progress ?? 28} 100`}
        />
      </svg>
    </span>
  );
}
export function Snackbar({
  open,
  children,
  onClose,
  duration = 5000,
}: {
  open: boolean;
  children: ReactNode;
  onClose: () => void;
  duration?: number;
}) {
  useEffect(() => {
    if (!open || duration <= 0) return;
    const timer = window.setTimeout(onClose, duration);
    return () => window.clearTimeout(timer);
  }, [open, duration, onClose]);
  return open ? (
    <div className="fixed z-8 [inset:auto_1rem_1rem_auto] [max-width:min(25rem,_calc(100%_-_2rem))] flex items-center gap-[0.7rem] py-2 px-[0.8rem] rounded-[0.6rem] bg-sidebar text-white [box-shadow:0_6px_16px_#10263730]">
      <div role="status">{children}</div>
      <IconButton label="Đóng thông báo" onClick={onClose}>
        ×
      </IconButton>
    </div>
  ) : null;
}
