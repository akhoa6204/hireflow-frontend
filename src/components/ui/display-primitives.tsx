import {
  useId,
  useState,
  type ComponentPropsWithoutRef,
  type ReactNode
} from "react";
import { IconButton } from "./selection";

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
