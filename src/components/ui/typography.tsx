import type { HTMLAttributes } from "react";

type Tag = "h1" | "h2" | "h3" | "p" | "span" | "small";

const typographyClasses: Record<Tag, string> = {
  h1: "[font-size:clamp(1.65rem,_3vw,_2.35rem)] [letter-spacing:-0.045em] [line-height:1.16] [margin:0_0_0.4rem]",
  h2: "text-[1.125rem] [letter-spacing:-0.018em] [margin:0_0_1rem]",
  h3: "text-[1rem]",
  p: "my-[0.45rem] mx-0",
  span: "",
  small: "",
};

export function Typography({
  as: Element = "p",
  ...props
}: HTMLAttributes<HTMLElement> & { as?: Tag }) {
  return <Element {...props} className={[typographyClasses[Element], props.className].filter(Boolean).join(" ")} />;
}
