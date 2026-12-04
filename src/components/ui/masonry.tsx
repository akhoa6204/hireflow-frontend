import {
  type ReactNode
} from "react";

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
      className="*:break-inside-avoid *:mbe-4 max-[600px]:[column-count:1]!"
      style={{ columnCount: columns, columnGap: gap }}
    >
      {children}
    </div>
  );
}
