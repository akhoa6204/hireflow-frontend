import { fmt } from "../../lib/format";
import { Panel } from "../../components/ui";
import type { Row } from "../../services/types";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";

export function JobDescription({
  job: j,
  children,
}: {
  job: Row;
  children?: ReactNode;
}) {
  const descriptionId = useId();
  const preview = useRef<HTMLParagraphElement>(null);
  const [expanded, setExpanded] = useState(false);
  const [truncated, setTruncated] = useState(false);

  useEffect(() => {
    const element = preview.current;
    if (!element || expanded) return;
    const measure = () =>
      setTruncated(element.scrollHeight > element.clientHeight + 1);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [expanded, j.description]);

  return (
    <Panel title="Mô tả công việc">
      <p
        id={descriptionId}
        ref={preview}
        className={`my-[0.45rem] mx-0 whitespace-pre-wrap wrap-anywhere ${expanded ? "" : "line-clamp-3"}`}
      >
        {j.description}
      </p>
      {(truncated || expanded) && (
        <button
          type="button"
          aria-controls={descriptionId}
          aria-expanded={expanded}
          className="cursor-pointer rounded border-0 bg-transparent p-0 text-sm font-semibold text-accent underline-offset-4 hover:underline focus-visible:outline-2"
          onClick={() => setExpanded((value) => !value)}
        >
          {expanded ? "Thu gọn JD" : "Xem đầy đủ JD"}
        </button>
      )}
      <p className="my-[0.45rem] mx-0">
        {j.level} · Chỉ tiêu {j.headcount} · Hạn tuyển {fmt(j.deadline)}
      </p>
      {children}
    </Panel>
  );
}
