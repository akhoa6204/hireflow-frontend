import {
  useEffect,
  useId,
  useState,
  type ComponentPropsWithoutRef,
  type ReactNode,
} from "react";
import { IconButton } from "./selection";

export function Box(props: ComponentPropsWithoutRef<"div">) {
  return <div {...props} />;
}
export function Container({
  className,
  ...props
}: ComponentPropsWithoutRef<"div">) {
  return <div {...props} className={`max-w-320 mx-auto px-4 ${className ?? ""}`} />;
}
export function Stack({
  direction = "column",
  gap = "1rem",
  style,
  ...props
}: ComponentPropsWithoutRef<"div"> & {
  direction?: "row" | "column";
  gap?: string;
  wrap?: boolean;
}) {
  const { wrap, ...rest } = props;
  return (
    <div
      {...rest}
      style={{
        display: "flex",
        flexDirection: direction,
        gap,
        flexWrap: wrap ? "wrap" : undefined,
        ...style,
      }}
    />
  );
}
export function Grid({
  minWidth = "14rem",
  gap = "1rem",
  style,
  ...props
}: ComponentPropsWithoutRef<"div"> & {
  minWidth?: string;
  gap?: string;
}) {
  return (
    <div
      {...props}
      style={{
        display: "grid",
        gridTemplateColumns: `repeat(auto-fit,minmax(min(100%,${minWidth}),1fr))`,
        gap,
        ...style,
      }}
    />
  );
}
export function Paper({
  className,
  ...props
}: ComponentPropsWithoutRef<"div">) {
  return <div {...props} className={`bg-surface border border-line rounded-panel shadow-panel p-4 ${className ?? ""}`} />;
}
export function Card({
  title,
  media,
  actions,
  children,
}: {
  title?: ReactNode;
  media?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
}) {
  return (
    <article className="bg-surface border border-line rounded-panel shadow-panel overflow-hidden [&_>_img]:block [&_>_img]:w-full [&_>_img]:h-auto">
      {media}
      <div className="p-4">
        {title && <h2 className="text-[1.125rem] [letter-spacing:-0.018em] [margin:0_0_1rem]">{title}</h2>}
        {children}
        {actions && <footer className="mt-3">{actions}</footer>}
      </div>
    </article>
  );
}
export function AppBar({
  sticky,
  ...props
}: ComponentPropsWithoutRef<"header"> & { sticky?: boolean }) {
  return (
    <header
      {...props}
      className={`bg-surface border-b border-line ${sticky ? "sticky top-0 z-2" : ""} ${props.className ?? ""}`}
    />
  );
}
export function Toolbar({
  className,
  ...props
}: ComponentPropsWithoutRef<"div">) {
  return <div {...props} className={`flex items-center gap-3 min-h-14 px-4 ${className ?? ""}`} />;
}
export function Accordion({
  title,
  children,
  ...props
}: Omit<ComponentPropsWithoutRef<"details">, "title"> & { title: ReactNode }) {
  return (
    <details {...props} className={`bg-surface border border-line rounded-panel shadow-panel [&_>_summary]:cursor-pointer [&_>_summary]:py-[0.65rem] [&_>_summary]:px-[0.85rem] [&_>_summary]:font-[650] [&_>_div]:pt-0 [&_>_div]:pb-3 [&_>_div]:px-[0.85rem] ${props.className ?? ""}`}>
      <summary className="focus-visible:outline-3 focus-visible:outline-[#2d92ad] focus-visible:outline-offset-2">{title}</summary>
      <div>{children}</div>
    </details>
  );
}
export function ImageList({
  items,
}: {
  items: { src: string; alt: string; caption?: ReactNode }[];
}) {
  return (
    <Grid className="[&_figure]:m-0 [&_img]:block [&_img]:w-full [&_img]:aspect-[4/3] [&_img]:object-cover [&_img]:rounded-panel">
      {items.map((item) => (
        <figure key={item.src}>
          <img src={item.src} alt={item.alt} loading="lazy" />
          {item.caption && <figcaption>{item.caption}</figcaption>}
        </figure>
      ))}
    </Grid>
  );
}
export function Avatar({ name, src }: { name: string; src?: string }) {
  const [failedSrc, setFailedSrc] = useState<string>();
  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0] ?? "")
    .join("")
    .toUpperCase();
  return (
    <span className="inline-grid place-items-center w-10 h-10 overflow-hidden rounded-full bg-accent-soft text-accent-hover font-[750] [&_img]:w-full [&_img]:h-full [&_img]:object-cover" aria-label={name} role="img">
      {src && src !== failedSrc ? (
        <img src={src} alt="" onError={() => setFailedSrc(src)} />
      ) : (
        initials || "?"
      )}
    </span>
  );
}
export function Badge({
  children,
  count,
  label,
}: {
  children: ReactNode;
  count: ReactNode;
  label?: string;
}) {
  return (
    <span className="relative inline-flex">
      {children}
      <span className="absolute top-0 end-0 [transform:translate(44%,_-40%)] min-w-5 px-1 rounded-full bg-accent text-white text-center text-[0.75rem]" aria-label={label}>
        {count}
      </span>
    </span>
  );
}
export function Chip({
  children,
  onRemove,
  removeLabel = "Xóa nhãn",
}: {
  children: ReactNode;
  onRemove?: () => void;
  removeLabel?: string;
}) {
  return (
    <span className="inline-flex items-center gap-[0.35rem] py-[0.15rem] px-[0.55rem] rounded-full bg-accent-soft text-accent-hover [&_.ui-icon-button]:w-[1.4rem] [&_.ui-icon-button]:min-h-[1.4rem] [&_.ui-icon-button]:bg-transparent [&_.ui-icon-button]:border-0">
      {children}
      {onRemove && (
        <IconButton label={removeLabel} onClick={onRemove}>
          ×
        </IconButton>
      )}
    </span>
  );
}
export function Divider() {
  return <hr className="border-0 border-t border-line" />;
}
export function Icon({
  children,
  label,
}: {
  children: ReactNode;
  label?: string;
}) {
  return (
    <span
      className="inline-grid align-middle place-items-center"
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      {children}
    </span>
  );
}
export function List(props: ComponentPropsWithoutRef<"ul">) {
  return <ul {...props} className={`grid gap-[0.4rem] ${props.className ?? ""}`} />;
}
export function ListItem(props: ComponentPropsWithoutRef<"li">) {
  return <li {...props} />;
}
export function Tooltip({
  text,
  children,
}: {
  text: string;
  children: ReactNode;
}) {
  const id = useId();
  return (
    <span className="relative inline-flex [&_>_[role=tooltip]]:invisible [&_>_[role=tooltip]]:pointer-events-none [&_>_[role=tooltip]]:absolute [&_>_[role=tooltip]]:z-6 [&_>_[role=tooltip]]:[inset-block-end:calc(100%_+_0.45rem)] [&_>_[role=tooltip]]:start-0 [&_>_[role=tooltip]]:w-max [&_>_[role=tooltip]]:[max-width:min(16rem,_70vw)] [&_>_[role=tooltip]]:py-[0.35rem] [&_>_[role=tooltip]]:px-[0.6rem] [&_>_[role=tooltip]]:rounded-[0.45rem] [&_>_[role=tooltip]]:text-white [&_>_[role=tooltip]]:bg-sidebar [&_>_[role=tooltip]]:text-[0.875rem] [&:hover_>_[role=tooltip]]:visible [&:focus-within_>_[role=tooltip]]:visible" tabIndex={0} aria-describedby={id}>
      {children}
      <span id={id} role="tooltip">
        {text}
      </span>
    </span>
  );
}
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
      className={`rounded-[0.55rem] py-[0.65rem] px-[0.85rem] wrap-anywhere ${alertTone[tone]}`}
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
