import {
  useId,
  useMemo,
  useState,
  type ComponentPropsWithoutRef,
  type ReactNode,
} from "react";
import { Button } from "./button";
import { Field } from "./forms";
import { Pagination } from "./navigation";
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from "./table";

type PickerProps = Omit<Parameters<typeof Field>[0], "type">;
export function DatePicker(props: PickerProps) {
  return <Field {...props} type="date" />;
}
export function TimePicker(props: PickerProps) {
  return <Field {...props} type="time" />;
}
export function DateTimePicker(props: PickerProps) {
  return <Field {...props} type="datetime-local" />;
}

type SortValue = string | number | null | undefined;
export type DataGridColumn<Row> = {
  key: string;
  label: string;
  render: (row: Row) => ReactNode;
  value?: (row: Row) => SortValue;
};

export function DataGrid<Row>({
  rows,
  columns,
  rowKey,
  pageSize = 10,
  label = "Dữ liệu",
}: {
  rows: Row[];
  columns: DataGridColumn<Row>[];
  rowKey: (row: Row) => string | number;
  pageSize?: number;
  label?: string;
}) {
  const [page, setPage] = useState(1);
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<{ key: string; descending: boolean }>();
  const filtered = useMemo(() => {
    const needle = query.trim().toLocaleLowerCase("vi");
    const result = needle
      ? rows.filter((row) =>
          columns.some((column) =>
            String(column.value?.(row) ?? "")
              .toLocaleLowerCase("vi")
              .includes(needle),
          ),
        )
      : [...rows];
    const getValue = columns.find((column) => column.key === sort?.key)?.value;
    if (getValue && sort)
      result.sort((a, b) => {
        const left = getValue(a),
          right = getValue(b);
        const difference =
          typeof left === "number" && typeof right === "number"
            ? left - right
            : String(left ?? "").localeCompare(String(right ?? ""), "vi", {
                numeric: true,
              });
        return sort.descending ? -difference : difference;
      });
    return result;
  }, [rows, columns, query, sort]);
  const size = Number.isFinite(pageSize)
    ? Math.max(1, Math.floor(pageSize))
    : 10;
  const pages = Math.max(1, Math.ceil(filtered.length / size));
  const current = Math.min(page, pages);
  return (
    <div className="grid gap-[0.85rem] [&>label]:max-w-80">
      {columns.some((column) => column.value) && (
        <Field
          label="Tìm kiếm"
          type="search"
          required={false}
          value={query}
          onChange={(value) => {
            setQuery(value);
            setPage(1);
          }}
        />
      )}
      <TableContainer>
        <Table aria-label={label}>
          <TableHead>
            <TableRow>
              {columns.map((column) => (
                <TableCell
                  header
                  key={column.key}
                  aria-sort={
                    sort?.key === column.key
                      ? sort.descending
                        ? "descending"
                        : "ascending"
                      : undefined
                  }
                >
                  {column.value ? (
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={() => {
                        setSort((previous) => ({
                          key: column.key,
                          descending:
                            previous?.key === column.key &&
                            !previous.descending,
                        }));
                        setPage(1);
                      }}
                    >
                      {column.label}
                    </Button>
                  ) : (
                    column.label
                  )}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {filtered.slice((current - 1) * size, current * size).map((row) => (
              <TableRow key={rowKey(row)}>
                {columns.map((column) => (
                  <TableCell key={column.key}>{column.render(row)}</TableCell>
                ))}
              </TableRow>
            ))}
            {!filtered.length && (
              <TableRow>
                <TableCell
                  colSpan={Math.max(1, columns.length)}
                  className="p-4 text-center text-muted"
                >
                  Không có kết quả.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>
      {pages > 1 && (
        <Pagination page={current} pages={pages} onChange={setPage} />
      )}
    </div>
  );
}

export type TreeNode = {
  id: string;
  label: string;
  children?: TreeNode[];
  onSelect?: () => void;
};

export function TreeView({
  items,
  label = "Cấu trúc",
}: {
  items: TreeNode[];
  label?: string;
}) {
  return (
    <nav aria-label={label}>
      <TreeBranch items={items} />
    </nav>
  );
}

function TreeBranch({ items }: { items: TreeNode[] }) {
  return (
    <ul className="grid gap-[0.4rem]">
      {items.map((item) => (
        <li key={item.id}>
          {item.children?.length ? (
            <details>
              <summary className="focus-visible:outline-3 focus-visible:outline-[#2d92ad] focus-visible:outline-offset-2">{item.label}</summary>
              <TreeBranch items={item.children} />
            </details>
          ) : item.onSelect ? (
            <Button type="button" variant="secondary" onClick={item.onSelect}>
              {item.label}
            </Button>
          ) : (
            item.label
          )}
        </li>
      ))}
    </ul>
  );
}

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
    <figure className="m-0 [&_figcaption]:font-bold [&_figcaption]:mb-[0.6rem] [&_ul]:list-none [&_ul]:m-0 [&_ul]:p-0 [&_ul]:grid [&_ul]:gap-[0.4rem] [&_li]:grid [&_li]:[grid-template-columns:minmax(5rem,_1fr)_minmax(3rem,_3fr)_auto] [&_li]:gap-2 [&_li]:items-center">
      <figcaption>{label}</figcaption>
      <ul>
        {items.map((item, index) => (
          <li key={index}>
            <span>{item.label}</span>
            <span aria-hidden="true" className="h-[0.65rem] bg-line rounded-full overflow-hidden [&_>_span]:block [&_>_span]:h-full [&_>_span]:bg-accent">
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
    <ol className="ps-5 [border-inline-start:2px_solid_var(--color-line)] list-none [&_li]:[margin-block:0_1rem] [&_time]:block [&_time]:text-muted [&_time]:text-[0.875rem]" aria-label={label}>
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

export function Masonry({
  columns = 3,
  gap = "1rem",
  children,
}: {
  columns?: number;
  gap?: string;
  children: ReactNode;
}) {
  return (
    <div
      className="[&_>_*]:break-inside-avoid [&_>_*]:[margin-block-end:1rem] max-[600px]:[column-count:1]!"
      style={{ columnCount: columns, columnGap: gap }}
    >
      {children}
    </div>
  );
}

export function TextareaAutosize({
  minRows = 2,
  maxRows = 12,
  onChange,
  style,
  ...props
}: ComponentPropsWithoutRef<"textarea"> & {
  minRows?: number;
  maxRows?: number;
}) {
  const id = useId();
  const resize = (element: HTMLTextAreaElement) => {
    element.style.height = "auto";
    element.style.height = `${element.scrollHeight + element.offsetHeight - element.clientHeight}px`;
  };
  return (
    <textarea
      {...props}
      id={props.id ?? id}
      rows={minRows}
      ref={(element) => {
        if (element) resize(element);
      }}
      style={{
        height: "auto",
        minHeight: 0,
        maxHeight: `calc(${Math.max(minRows, maxRows)}lh + 1.2rem)`,
        ...style,
      }}
      onChange={(event) => {
        resize(event.currentTarget);
        onChange?.(event);
      }} className={["font-[inherit] min-w-0 w-full py-[0.55rem] px-[0.7rem] border border-[#c8d4e0] rounded-[0.55rem] bg-white text-ink min-h-24 resize-y focus-visible:outline-3 focus-visible:outline-[#2d92ad] focus-visible:outline-offset-2", props.className].filter(Boolean).join(" ")}
    />
  );
}
