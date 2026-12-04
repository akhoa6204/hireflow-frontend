import type { ComponentPropsWithoutRef } from "react";

type ButtonProps = ComponentPropsWithoutRef<"button"> & {
  variant?: "primary" | "secondary" | "danger";
};

const variants = {
  primary: "border-transparent bg-accent text-white",
  secondary: "border-line bg-white text-ink",
  danger: "border-[#ecc6cb] bg-[#fff0f0] text-[#9e2935]",
} as const;

export function Button({
  className,
  type = "submit",
  variant = "primary",
  ...props
}: ButtonProps) {
  return (
    <button
      {...props}
      type={type}
      className={[
        "min-h-10 cursor-pointer rounded-[0.55rem] border px-[0.9rem] py-2 font-[inherit] text-[0.875rem] font-[650]",
        "enabled:hover:brightness-93 disabled:cursor-not-allowed disabled:opacity-55",
        "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#2d92ad]",
        variants[variant],
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    />
  );
}
