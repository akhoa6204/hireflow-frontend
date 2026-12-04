import {
  useMemo,
  useState, type ReactNode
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
