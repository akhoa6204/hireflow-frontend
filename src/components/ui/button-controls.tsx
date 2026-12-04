import {
  type ComponentPropsWithoutRef
} from "react";
import { Button } from "./button";

export type Choice = { value: string; label: string; disabled?: boolean };

export function ButtonGroup({
  className,
  ...props
}: ComponentPropsWithoutRef<"div">) {
  return (
    <div
      role="group"
      {...props}
      className={["ui-button-group flex items-center gap-2 flex-wrap", className].filter(Boolean).join(" ")}
    />
  );
}

export function ToggleButton({
  pressed,
  ...props
}: ComponentPropsWithoutRef<"button"> & { pressed: boolean }) {
  return (
    <Button
      type="button"
      variant={pressed ? "primary" : "secondary"}
      {...props}
      aria-pressed={pressed}
    />
  );
}

export function IconButton({
  label,
  ...props
}: ComponentPropsWithoutRef<"button"> & { label: string }) {
  return (
    <Button
      type="button"
      variant="secondary"
      {...props}
      aria-label={label}
      className={`ui-icon-button inline-grid place-items-center p-0 w-10 ${props.className ?? ""}`}
    />
  );
}

export function Fab({
  label,
  ...props
}: ComponentPropsWithoutRef<"button"> & { label: string }) {
  return (
    <Button
      type="button"
      {...props}
      aria-label={label}
      className={`inline-grid place-items-center p-0 w-10 w-[3.2rem] min-h-[3.2rem] rounded-2xl [box-shadow:0_5px_18px_#10263726] ${props.className ?? ""}`}
    />
  );
}
