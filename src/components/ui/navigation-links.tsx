import {
  type ComponentPropsWithoutRef,
  type ReactNode
} from "react";

export function Link(props: ComponentPropsWithoutRef<"a">) {
  return <a {...props} className={["text-accent-hover [text-underline-offset:0.2em] not-hover:no-underline focus-visible:outline-3 focus-visible:outline-[#2d92ad] focus-visible:outline-offset-2", props.className].filter(Boolean).join(" ")} />;
}

export function Breadcrumbs({
  items,
  label = "Đường dẫn",
}: {
  items: { label: ReactNode; href?: string }[];
  label?: string;
}) {
  return (
    <nav aria-label={label}>
      <ol className="flex flex-wrap items-center gap-[0.6rem] list-none m-0 p-0">
        {items.map((item, index) => {
          const current = index === items.length - 1;
          return (
            <li key={index} aria-current={current ? "page" : undefined}
              className="not-first:before:content-['/'] not-first:before:me-[0.6rem] not-first:before:text-muted">
              {item.href && !current ? (
                <Link href={item.href}>{item.label}</Link>
              ) : (
                item.label
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
