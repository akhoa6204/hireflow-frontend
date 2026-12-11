import {
  useId, type ComponentPropsWithoutRef,
  type ReactNode
} from "react";

import type { Choice } from "./button-controls";

export function NumberField({
  label,
  ...props
}: Omit<ComponentPropsWithoutRef<"input">, "type"> & { label: ReactNode }) {
  return (
    <label className="flex flex-col gap-[0.3rem] text-[0.875rem] font-[650] [&:has(input[type=checkbox])]:flex-row [&:has(input[type=checkbox])]:items-center">
      {label}
      <input {...props} type="number" className={["font-[inherit] min-w-0 w-full py-[0.55rem] px-[0.7rem] border border-[#c8d4e0] rounded-[0.55rem] in-[.erp]:rounded-none bg-white text-ink [&[type=checkbox]]:w-auto [&[type=checkbox]]:accent-accent [&[type=range]]:accent-accent [&[type=range]]:px-0 focus-visible:outline-3 focus-visible:outline-[#2d92ad] focus-visible:outline-offset-2", props.className].filter(Boolean).join(" ")} />
    </label>
  );
}

export function Radio(props: Omit<ComponentPropsWithoutRef<"input">, "type">) {
  return <input {...props} type="radio" className={["font-[inherit] min-w-0 w-full py-[0.55rem] px-[0.7rem] border border-[#c8d4e0] rounded-[0.55rem] bg-white text-ink [&[type=checkbox]]:w-auto [&[type=checkbox]]:accent-accent [&[type=range]]:accent-accent [&[type=range]]:px-0 focus-visible:outline-3 focus-visible:outline-[#2d92ad] focus-visible:outline-offset-2", props.className].filter(Boolean).join(" ")} />;
}

export function RadioGroup({
  label,
  name,
  options,
  value,
  onChange,
  required,
}: {
  label: ReactNode;
  name?: string;
  options: Choice[];
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
}) {
  const id = useId();
  return (
    <fieldset className="m-0 min-w-0 p-3 border border-line rounded-panel [&_legend]:px-[0.35rem] [&_legend]:font-[650]">
      <legend>{label}</legend>
      {options.map((option) => (
        <label className="flex flex-col gap-[0.3rem] text-[0.875rem] font-[650] [&:has(input[type=checkbox])]:flex-row [&:has(input[type=checkbox])]:items-center flex items-center gap-2 flex-wrap flex-row [&_input]:flex-none [&_input]:w-auto [&_input]:accent-accent" key={option.value}>
          <Radio
            name={name ?? id}
            value={option.value}
            checked={value === option.value}
            disabled={option.disabled}
            required={required}
            onChange={() => onChange(option.value)}
          />
          {option.label}
        </label>
      ))}
    </fieldset>
  );
}

export function Switch({
  label,
  ...props
}: Omit<ComponentPropsWithoutRef<"input">, "type"> & { label: ReactNode }) {
  return (
    <label className="flex flex-col gap-[0.3rem] text-[0.875rem] font-[650] [&:has(input[type=checkbox])]:flex-row [&:has(input[type=checkbox])]:items-center flex items-center gap-2 flex-wrap flex-row [&_input]:flex-none [&_input]:w-auto [&_input]:accent-accent [&_input]:appearance-none [&_input]:cursor-pointer [&_input]:w-10 [&_input]:h-[1.35rem] [&_input]:p-[0.1rem] [&_input]:rounded-full [&_input]:bg-line [&_input::before]:content-[''] [&_input::before]:block [&_input::before]:w-4 [&_input::before]:h-4 [&_input::before]:rounded-full [&_input::before]:bg-white [&_input:checked]:bg-accent [&_input:checked::before]:[transform:translateX(1.05rem)] [&_input:disabled]:cursor-not-allowed [&_input:disabled]:opacity-50">
      <input {...props} type="checkbox" role="switch" className={["font-[inherit] min-w-0 w-full py-[0.55rem] px-[0.7rem] border border-[#c8d4e0] rounded-[0.55rem] bg-white text-ink [&[type=checkbox]]:w-auto [&[type=checkbox]]:accent-accent [&[type=range]]:accent-accent [&[type=range]]:px-0 focus-visible:outline-3 focus-visible:outline-[#2d92ad] focus-visible:outline-offset-2", props.className].filter(Boolean).join(" ")} />
      {label}
    </label>
  );
}

export function Slider({
  label,
  ...props
}: Omit<ComponentPropsWithoutRef<"input">, "type"> & { label: ReactNode }) {
  return (
    <label className="flex flex-col gap-[0.3rem] text-[0.875rem] font-[650] [&:has(input[type=checkbox])]:flex-row [&:has(input[type=checkbox])]:items-center">
      {label}
      <input {...props} type="range" className={["font-[inherit] min-w-0 w-full py-[0.55rem] px-[0.7rem] border border-[#c8d4e0] rounded-[0.55rem] bg-white text-ink [&[type=checkbox]]:w-auto [&[type=checkbox]]:accent-accent [&[type=range]]:accent-accent [&[type=range]]:px-0 focus-visible:outline-3 focus-visible:outline-[#2d92ad] focus-visible:outline-offset-2", props.className].filter(Boolean).join(" ")} />
    </label>
  );
}

export function Rating({
  label,
  value,
  onChange,
  max = 5,
  name,
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
  max?: number;
  name?: string;
}) {
  const id = useId();
  return (
    <fieldset className="m-0 min-w-0 p-3 border border-line rounded-panel [&_legend]:px-[0.35rem] [&_legend]:font-[650]">
      <legend>{label}</legend>
      <div className="flex gap-1 [&_label]:relative [&_label]:cursor-pointer [&_input]:absolute [&_input]:inset-0 [&_input]:w-full [&_input]:h-full [&_input]:m-0 [&_input]:opacity-0 [&_input]:cursor-[inherit] [&_span]:text-[1.5rem] [&_span]:text-muted [&_span[data-filled=true]]:text-[#976300] [&_input:focus-visible_+_span]:[outline:2px_solid_var(--color-accent)] [&_input:focus-visible_+_span]:rounded-[0.2rem] [&_input:disabled]:cursor-not-allowed [&_input:disabled]:opacity-50">
        {Array.from({ length: max }, (_, index) => index + 1).map((score) => (
          <label key={score} className="flex flex-col gap-[0.3rem] text-[0.875rem] font-[650] [&:has(input[type=checkbox])]:flex-row [&:has(input[type=checkbox])]:items-center">
            <Radio
              name={name ?? id}
              aria-label={`${score} / ${max}`}
              checked={score === value}
              value={score}
              onChange={() => onChange(score)}
            />
            <span aria-hidden="true" data-filled={score <= value}>
              ★
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
