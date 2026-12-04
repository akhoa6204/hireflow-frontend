import {
  type ComponentPropsWithoutRef,
  type ReactNode
} from "react";

export function Box(props: ComponentPropsWithoutRef<"div">) {
  return <div {...props} />;
}
export function Container({
  className,
  ...props
}: ComponentPropsWithoutRef<"div">) {
  return <div {...props} className={`max-w-320 mx-auto px-4 ${className ?? ""}`} />;
}
export function Stack({
  direction = "column",
  gap = "1rem",
  style,
  ...props
}: ComponentPropsWithoutRef<"div"> & {
  direction?: "row" | "column";
  gap?: string;
  wrap?: boolean;
}) {
  const { wrap, ...rest } = props;
  return (
    <div
      {...rest}
      style={{
        display: "flex",
        flexDirection: direction,
        gap,
        flexWrap: wrap ? "wrap" : undefined,
        ...style,
      }}
    />
  );
}
export function Grid({
  minWidth = "14rem",
  gap = "1rem",
  style,
  ...props
}: ComponentPropsWithoutRef<"div"> & {
  minWidth?: string;
  gap?: string;
}) {
  return (
    <div
      {...props}
      style={{
        display: "grid",
        gridTemplateColumns: `repeat(auto-fit,minmax(min(100%,${minWidth}),1fr))`,
        gap,
        ...style,
      }}
    />
  );
}
export function Paper({
  className,
  ...props
}: ComponentPropsWithoutRef<"div">) {
  return <div {...props} className={`bg-surface border border-line rounded-panel shadow-panel p-4 ${className ?? ""}`} />;
}
export function Card({
  title,
  media,
  actions,
  children,
}: {
  title?: ReactNode;
  media?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
}) {
  return (
    <article className="bg-surface border border-line rounded-panel shadow-panel overflow-hidden [&_>_img]:block [&_>_img]:w-full [&_>_img]:h-auto">
      {media}
      <div className="p-4">
        {title && <h2 className="text-[1.125rem] [letter-spacing:-0.018em] [margin:0_0_1rem]">{title}</h2>}
        {children}
        {actions && <footer className="mt-3">{actions}</footer>}
      </div>
    </article>
  );
}
export function AppBar({
  sticky,
  ...props
}: ComponentPropsWithoutRef<"header"> & { sticky?: boolean }) {
  return (
    <header
      {...props}
      className={`bg-surface border-b border-line ${sticky ? "sticky top-0 z-2" : ""} ${props.className ?? ""}`}
    />
  );
}
export function Toolbar({
  className,
  ...props
}: ComponentPropsWithoutRef<"div">) {
  return <div {...props} className={`flex items-center gap-3 min-h-14 px-4 ${className ?? ""}`} />;
}
export function Accordion({
  title,
  children,
  ...props
}: Omit<ComponentPropsWithoutRef<"details">, "title"> & { title: ReactNode }) {
  return (
    <details {...props} className={`bg-surface border border-line rounded-panel shadow-panel [&_>_summary]:cursor-pointer [&_>_summary]:py-[0.65rem] [&_>_summary]:px-[0.85rem] [&_>_summary]:font-[650] [&_>_div]:pt-0 [&_>_div]:pb-3 [&_>_div]:px-[0.85rem] ${props.className ?? ""}`}>
      <summary className="focus-visible:outline-3 focus-visible:outline-[#2d92ad] focus-visible:outline-offset-2">{title}</summary>
      <div>{children}</div>
    </details>
  );
}
export function ImageList({
  items,
}: {
  items: { src: string; alt: string; caption?: ReactNode }[];
}) {
  return (
    <Grid className="[&_figure]:m-0 [&_img]:block [&_img]:w-full [&_img]:aspect-[4/3] [&_img]:object-cover [&_img]:rounded-panel">
      {items.map((item) => (
        <figure key={item.src}>
          <img src={item.src} alt={item.alt} loading="lazy" />
          {item.caption && <figcaption>{item.caption}</figcaption>}
        </figure>
      ))}
    </Grid>
  );
}
