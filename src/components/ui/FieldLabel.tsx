import type { ReactNode } from "react";
import { Tooltip } from "./display-primitives";

export function FieldLabel({
  children,
  hint,
}: {
  children: ReactNode;
  hint?: string;
}) {
  if (!hint) return <>{children}</>;

  return (
    <span className="flex items-center gap-1.5">
      <span>{children}</span>
      <Tooltip text={hint}>
        <span
          aria-label="Hướng dẫn"
          className="inline-grid size-4 shrink-0 place-items-center rounded-full border border-slate-400 text-[0.65rem] leading-none text-slate-600 cursor-help"
        >
          ?
        </span>
      </Tooltip>
    </span>
  );
}
