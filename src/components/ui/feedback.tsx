import { displayLabel } from "../../lib/labels";
import { Progress } from "./progress";
import { Button } from "./button";
import type { useData, useAction } from "../../hooks/useRequests";
import type { ReactNode } from "react";
import { Toast } from "./toast";

export function Msg({ a }: { a: ReturnType<typeof useAction> }) {
  return (
    <>
      {a.error && <Toast variant="error">{a.error}</Toast>}
      {a.notice && <Toast>{a.notice}</Toast>}
    </>
  );
}

const positive = new Set([
  "OPEN",
  "ACTIVE",
  "HIRED",
  "CONNECTED",
  "APPROVED",
  "SCHEDULED",
]);
const negative = new Set(["ERROR", "REJECTED", "DEACTIVATED"]);

export function Pill({ v, label }: { v: string | null | undefined; label?: string }) {
  return (
    <span
      className={`inline-block whitespace-nowrap rounded-full px-[0.55rem] py-[0.2rem] text-[0.875rem] font-[650] ${
        v && positive.has(v)
          ? "bg-[#dff4eb] text-[#146048]"
          : v && negative.has(v)
            ? "bg-[#ffecef] text-[#942837]"
            : "bg-[#edf2f7] text-[#3b4e67]"
      }`}
    >
      {label ?? displayLabel(v)}
    </span>
  );
}

export function Data({
  q,
  children,
}: {
  q: ReturnType<typeof useData>;
  children: (v: any) => ReactNode;
}) {
  return q.isPending ? (
    <Progress label="Đang tải dữ liệu" />
  ) : q.error ? (
    <Toast variant="error">
      {q.error.message}
      <Button type="button" variant="secondary" onClick={() => q.refetch()}>
        Thử lại
      </Button>
    </Toast>
  ) : (
    <>{children(q.data)}</>
  );
}
