import type { ReactNode } from "react";

export function Toast({
  children,
  variant = "success",
}: {
  children: ReactNode;
  variant?: "success" | "error";
}) {
  return (
    <div
      className={`my-3 wrap-anywhere rounded-[0.55rem] in-[.erp]:rounded-none px-[0.85rem] py-[0.65rem] [&_button]:ms-2 ${variant === "error" ? "bg-[#ffeeef] text-[#912533]" : "bg-[#e3f5ed] text-[#18573f]"}`}
      role={variant === "error" ? "alert" : "status"}
    >
      {children}
    </div>
  );
}
