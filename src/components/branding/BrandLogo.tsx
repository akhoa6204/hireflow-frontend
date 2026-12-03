import { type ComponentProps } from "react";

type BrandLogoProps = Omit<
  ComponentProps<"img">,
  "src" | "width" | "height"
> & {
  variant?: "light" | "dark";
  size?: number;
  symbolOnly?: boolean;
  tagline?: boolean;
};

export function BrandLogo({
  variant = "light",
  size = 44,
  symbolOnly = false,
  tagline = false,
  alt = "HireFlow",
  className,
  ...props
}: BrandLogoProps) {
  const theme = variant === "dark" ? "-dark" : "";
  const asset = symbolOnly
    ? `hireflow-symbol${theme}`
    : `hireflow-logo${theme}${tagline ? "-with-tagline" : ""}`;
  return (
    <img
      {...props}
      className={className}
      src={`${import.meta.env.BASE_URL}branding/${asset}.svg`}
      alt={alt}
      width={symbolOnly ? size : size * 3.6}
      height={size}
    />
  );
}
