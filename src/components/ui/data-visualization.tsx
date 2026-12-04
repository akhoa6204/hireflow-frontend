import {
  type ReactNode
} from "react";

export function BarChart({
  label,
  items,
}: {
  label: string;
  items: { label: string; value: number }[];
}) {
  const max = Math.max(
    1,
    ...items
      .filter((item) => Number.isFinite(item.value))
      .map((item) => item.value),
  );
  return (
    <figure className="m-0 [&_figcaption]:font-bold [&_figcaption]:mb-[0.6rem] [&_ul]:list-none [&_ul]:m-0 [&_ul]:p-0 [&_ul]:grid [&_ul]:gap-[0.4rem] [&_li]:grid [&_li]:grid-cols-[minmax(5rem,1fr)_minmax(3rem,3fr)_auto] [&_li]:gap-2 [&_li]:items-center">
      <figcaption>{label}</figcaption>
      <ul>
        {items.map((item, index) => (
          <li key={index}>
            <span>{item.label}</span>
            <span
              aria-hidden="true"
              className="h-[0.65rem] bg-line rounded-full overflow-hidden [&_>_span]:block [&_>_span]:h-full [&_>_span]:bg-accent"
            >
              <span
                style={{
                  width: `${Number.isFinite(item.value) ? (Math.max(0, item.value) / max) * 100 : 0}%`,
                }}
              />
            </span>
            <strong>{item.value}</strong>
          </li>
        ))}
      </ul>
    </figure>
  );
}

export function Timeline({
  items,
  label = "Dòng thời gian",
}: {
  items: {
    id: string;
    title: ReactNode;
    description?: ReactNode;
    date?: string;
    dateTime?: string;
  }[];
  label?: string;
}) {
  return (
    <ol
      className="ps-5 [border-inline-start:2px_solid_var(--color-line)] list-none [&_li]:my-[0_1rem] [&_time]:block [&_time]:text-muted [&_time]:text-[0.875rem]"
      aria-label={label}
    >
      {items.map((item) => (
        <li key={item.id}>
          {item.date && <time dateTime={item.dateTime}>{item.date}</time>}
          <strong>{item.title}</strong>
          {item.description && <div>{item.description}</div>}
        </li>
      ))}
    </ol>
  );
}
