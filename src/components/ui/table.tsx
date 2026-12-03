import type { ComponentPropsWithoutRef, ReactNode } from "react";

export function TableContainer({
  className,
  ...props
}: ComponentPropsWithoutRef<"div">) {
  return (
    <div
      {...props}
      className={className ? `overflow-auto max-w-full rounded-xl border border-line focus-visible:outline-3 focus-visible:outline-[#2d92ad] focus-visible:outline-offset-2 ${className}` : "overflow-auto max-w-full rounded-xl border border-line focus-visible:outline-3 focus-visible:outline-[#2d92ad] focus-visible:outline-offset-2"}
    />
  );
}

export function Table(props: ComponentPropsWithoutRef<"table">) {
  return <table {...props} className={["w-full border-collapse text-left", props.className].filter(Boolean).join(" ")} />;
}

export function TableHead(props: ComponentPropsWithoutRef<"thead">) {
  return <thead {...props} />;
}

export function TableBody(props: ComponentPropsWithoutRef<"tbody">) {
  return <tbody {...props} />;
}

export function TableRow(props: ComponentPropsWithoutRef<"tr">) {
  return <tr {...props} className={["[tbody_&]:hover:bg-canvas [tbody_&]:focus-within:bg-accent-soft [&:last-child>td]:border-b-0", props.className].filter(Boolean).join(" ")} />;
}

type TableCellProps =
  | ({ header: true } & ComponentPropsWithoutRef<"th">)
  | ({ header?: false } & ComponentPropsWithoutRef<"td">);

export function TableCell(props: TableCellProps) {
  if (props.header) {
    const { header, scope = "col", ...cell } = props;
    return <th scope={scope} {...cell} className={["py-3.5 px-4 border-b border-line align-middle text-[0.875rem] bg-canvas text-muted font-semibold whitespace-nowrap", cell.className].filter(Boolean).join(" ")} />;
  }
  const { header, ...cell } = props;
  return <td {...cell} className={["py-3.5 px-4 border-b border-line align-middle text-[0.875rem]", cell.className].filter(Boolean).join(" ")} />;
}

export function DataTable<Row extends { id?: string | number }>({
  rows,
  columns,
  onRowClick,
  empty = "Chưa có dữ liệu.",
}: {
  rows: Row[];
  columns: [string, (row: Row) => ReactNode][];
  empty?: ReactNode;
  onRowClick?: (row: Row) => void;
}) {
  return (
    <TableContainer>
      <Table>
        <TableHead>
          <TableRow>
            {columns.map(([label], index) => (
              <TableCell header key={index}>
                {label}
              </TableCell>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {rows.map((row, index) => (
            <TableRow key={row.id ?? index}
              className={onRowClick ? "cursor-pointer" : undefined}
              onClick={onRowClick ? (event) => {
                if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                if (event.target instanceof Element && event.target.closest("a, button, input, select, textarea, label, [role=button], [role=link]")) return;
                if (window.getSelection()?.toString()) return;
                onRowClick(row);
              } : undefined}>
              {columns.map(([, render], columnIndex) => (
                <TableCell key={columnIndex}>{render(row)}</TableCell>
              ))}
            </TableRow>
          ))}
          {!rows.length && (
            <TableRow>
              <TableCell colSpan={columns.length} className="p-4 text-center text-muted">
                {empty}
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
