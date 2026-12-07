import type { ComponentPropsWithoutRef } from "react";
import { WorkspaceIcon } from "./WorkspaceIcon";

export function HeaderAction({
  label,
  icon,
  ...props
}: Omit<ComponentPropsWithoutRef<"button">, "children" | "className"> & {
  label: string;
  icon: "save" | "add" | "logout" | "trash";
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className="inline-grid size-9 place-items-center rounded-md border border-slate-300 bg-slate-100 p-0 text-slate-800 hover:bg-slate-200 focus-visible:outline-2 focus-visible:outline-accent disabled:opacity-40"
      {...props}
    >
      <WorkspaceIcon name={icon} />
    </button>
  );
}
