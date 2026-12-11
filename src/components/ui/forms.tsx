import { FieldLabel } from "./FieldLabel";
import type { ComponentPropsWithoutRef, ReactNode } from "react";

export function Input(props: ComponentPropsWithoutRef<"input">) {
  return (
    <input
      {...props}
      className={[
        "font-[inherit] min-w-0 w-full py-[0.55rem] px-[0.7rem] border border-[#c8d4e0] rounded-[0.55rem] in-[.erp]:rounded-none in-[.erp]:focus-visible:outline-2 in-[.erp]:focus-visible:outline-offset-0 in-[.erp]:focus-visible:outline-ink bg-white text-ink [[type=checkbox]]:w-auto [[type=checkbox]]:accent-accent [[type=range]]:accent-accent [[type=range]]:px-0 focus-visible:outline-3 focus-visible:outline-[#2d92ad] focus-visible:outline-offset-2",
        props.className,
      ]
        .filter(Boolean)
        .join(" ")}
    />
  );
}

export function Textarea(props: ComponentPropsWithoutRef<"textarea">) {
  return (
    <textarea
      {...props}
      className={[
        "font-[inherit] min-w-0 w-full py-[0.55rem] px-[0.7rem] border border-[#c8d4e0] rounded-[0.55rem] in-[.erp]:rounded-none in-[.erp]:focus-visible:outline-2 in-[.erp]:focus-visible:outline-offset-0 in-[.erp]:focus-visible:outline-ink bg-white text-ink min-h-24 resize-y focus-visible:outline-3 focus-visible:outline-[#2d92ad] focus-visible:outline-offset-2",
        props.className,
      ]
        .filter(Boolean)
        .join(" ")}
    />
  );
}

export function Checkbox(
  props: Omit<ComponentPropsWithoutRef<"input">, "type">,
) {
  return (
    <input
      {...props}
      type="checkbox"
      className={[
        "font-[inherit] min-w-0 w-full py-[0.55rem] px-[0.7rem] border border-[#c8d4e0] rounded-[0.55rem] in-[.erp]:rounded-none in-[.erp]:focus-visible:outline-2 in-[.erp]:focus-visible:outline-offset-0 in-[.erp]:focus-visible:outline-ink bg-white text-ink [[type=checkbox]]:w-auto [[type=checkbox]]:accent-accent [[type=range]]:accent-accent [[type=range]]:px-0 focus-visible:outline-3 focus-visible:outline-[#2d92ad] focus-visible:outline-offset-2",
        props.className,
      ]
        .filter(Boolean)
        .join(" ")}
    />
  );
}

type LabelProps = { label: ReactNode; hint?: string };
type InputProps = Omit<ComponentPropsWithoutRef<"input">, "onChange"> &
  LabelProps & {
    onChange?: (value: string) => void;
  };

export function Field({
  label,
  hint,
  type = "text",
  required = true,
  onChange,
  ...props
}: InputProps) {
  return (
    <label className="flex flex-col gap-[0.3rem] text-[0.875rem] font-[650] [&:has(input[type=checkbox])]:flex-row [&:has(input[type=checkbox])]:items-center">
      <FieldLabel hint={hint}>{label}</FieldLabel>
      <Input
        {...props}
        type={type}
        required={required}
        onChange={
          onChange ? (event) => onChange(event.target.value) : undefined
        }
      />
    </label>
  );
}

type SelectProps = Omit<
  ComponentPropsWithoutRef<"select">,
  "onChange" | "children"
> &
  LabelProps & {
    options: [string, string][];
    onChange?: (value: string) => void;
  };

export function Select({
  label,
  hint,
  options,
  required = true,
  onChange,
  ...props
}: SelectProps) {
  return (
    <label className="flex flex-col gap-[0.3rem] text-[0.875rem] font-[650] [&:has(input[type=checkbox])]:flex-row [&:has(input[type=checkbox])]:items-center">
      <FieldLabel hint={hint}>{label}</FieldLabel>
      <select
        {...props}
        required={required}
        onChange={
          onChange ? (event) => onChange(event.target.value) : undefined
        }
        className={[
          "font-[inherit] min-w-0 w-full py-[0.55rem] px-[0.7rem] border border-[#c8d4e0] rounded-[0.55rem] in-[.erp]:rounded-none in-[.erp]:focus-visible:outline-2 in-[.erp]:focus-visible:outline-offset-0 in-[.erp]:focus-visible:outline-ink bg-white text-ink appearance-none pr-8 bg-(image:--select-chevron) bg-position-[right_0.65rem_center] bg-no-repeat focus-visible:outline-3 focus-visible:outline-[#2d92ad] focus-visible:outline-offset-2",
          props.className,
        ]
          .filter(Boolean)
          .join(" ")}
      >
        <option value="">Chọn…</option>
        {options.map(([key, value]) => (
          <option key={key} value={key}>
            {value}
          </option>
        ))}
      </select>
    </label>
  );
}
