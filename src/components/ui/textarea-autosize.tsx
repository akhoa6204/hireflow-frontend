import {
  useId, type ComponentPropsWithoutRef
} from "react";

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
      }}
      className={[
        "font-[inherit] min-w-0 w-full py-[0.55rem] px-[0.7rem] border border-[#c8d4e0] rounded-[0.55rem] in-[.erp]:rounded-none bg-white text-ink min-h-24 resize-y focus-visible:outline-3 focus-visible:outline-[#2d92ad] focus-visible:outline-offset-2",
        props.className,
      ]
        .filter(Boolean)
        .join(" ")}
    />
  );
}
