import type { ComponentPropsWithoutRef, ReactNode } from "react";

type LoginFieldProps = Omit<ComponentPropsWithoutRef<"input">, "className" | "id"> & {
  id: string;
  label: string;
  /** Control rendered inside the input on the right, such as a show-password toggle. */
  trailing?: ReactNode;
};

const inputClass =
  "w-full min-h-13 rounded-none border border-ink/25 bg-white px-4 font-[inherit] text-base text-ink placeholder:text-muted hover:border-ink/50 focus-visible:border-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

export function LoginField({ id, label, trailing, ...input }: LoginFieldProps) {
  return (
    <div className="grid gap-2">
      <label htmlFor={id} className="font-mono text-xs font-medium tracking-wide text-muted uppercase">
        {label}
      </label>
      <div className="relative">
        <input id={id} className={trailing ? `${inputClass} pr-24` : inputClass} {...input} />
        {trailing}
      </div>
    </div>
  );
}
