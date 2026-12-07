import { useEffect, useRef, useState } from "react";
import type { ChangeEvent, KeyboardEvent } from "react";

import { FieldLabel } from "./ui/FieldLabel";

const chipColors = [
  "bg-blue-100 text-blue-900 border-blue-200",
  "bg-emerald-100 text-emerald-900 border-emerald-200",
  "bg-violet-100 text-violet-900 border-violet-200",
  "bg-amber-100 text-amber-900 border-amber-200",
  "bg-rose-100 text-rose-900 border-rose-200",
  "bg-cyan-100 text-cyan-900 border-cyan-200",
];

type Chip = { value: string; color: string };

export function TokenInput({
  name,
  initialValues,
  label,
  email = false,
  maxLength,
  onValueChange,
}: {
  name: string;
  initialValues: string[];
  label: string;
  email?: boolean;
  maxLength?: number;
  onValueChange?: (value: string) => void;
}) {
  const [chips, setChips] = useState<Chip[]>(() =>
    initialValues.map((value, index) => ({
      value: email ? value.toLowerCase() : value,
      color: chipColors[index % chipColors.length],
    })),
  );
  const [draft, setDraft] = useState("");
  const input = useRef<HTMLInputElement>(null);

  function addTokens(parts: string[]) {
    setChips((current) => {
      const seen = new Set(current.map((chip) => chip.value));
      const next = [...current];
      for (const part of parts) {
        const value = part.trim();
        const token = email ? value.toLowerCase() : value;
        if (!token || seen.has(token)) continue;
        seen.add(token);
        next.push({
          value: token,
          color: chipColors[Math.floor(Math.random() * chipColors.length)],
        });
      }
      return next;
    });
  }

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const value = event.target.value.replace(/[,;]/g, " ");
    if (!/\s/.test(value)) {
      setDraft(value);
      return;
    }
    const parts = value.split(/\s+/);
    const complete = /\s$/.test(value) ? parts : parts.slice(0, -1);
    addTokens(complete);
    setDraft(/\s$/.test(value) ? "" : (parts.at(-1) ?? ""));
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.nativeEvent.isComposing) return;
    if (event.key === "," || event.key === ";") {
      event.preventDefault();
      return;
    }
    if (event.key === "Enter") event.preventDefault();
    if (["Enter", " "].includes(event.key) && draft.trim()) {
      event.preventDefault();
      addTokens([draft]);
      setDraft("");
    } else if (event.key === "Backspace" && !draft && chips.length) {
      setChips((current) => current.slice(0, -1));
    }
  }

  const value = [...chips.map((chip) => chip.value), draft]
    .map((part) => part.trim())
    .filter(Boolean)
    .join(",");
  useEffect(() => onValueChange?.(value), [onValueChange, value]);
  useEffect(() => {
    input.current?.setCustomValidity(
      maxLength && value.length > maxLength
        ? `Tổng độ dài tối đa là ${maxLength} ký tự.`
        : "",
    );
  }, [value, maxLength]);

  return (
    <div
      className={`${email ? "col-span-full" : "min-w-0"} grid gap-1 text-sm font-semibold`}
    >
      <label htmlFor={`${name}-entry`}>
        <FieldLabel
          hint={`Nhấn dấu cách hoặc Enter để thêm ${email ? "email" : "kỹ năng"}.`}
        >
          {label}
        </FieldLabel>
      </label>
      <div className="flex min-h-11 flex-wrap items-center gap-2 rounded-lg border border-line bg-surface px-2 py-1">
        {chips.map((chip) => (
          <span
            key={chip.value}
            className={`inline-flex max-w-full items-center gap-1 rounded-full border px-2 py-1 text-xs font-medium ${chip.color}`}
          >
            <span className="truncate">{chip.value}</span>
            <button
              type="button"
              aria-label={`Xóa ${chip.value}`}
              className="inline-grid size-5 shrink-0 cursor-pointer appearance-none place-items-center rounded-full border-0 bg-transparent p-0 text-current hover:bg-current/10 focus-visible:outline-2 focus-visible:outline-current"
              onClick={() =>
                setChips((current) =>
                  current.filter((item) => item.value !== chip.value),
                )
              }
            >
              <svg
                aria-hidden="true"
                className="size-3"
                viewBox="0 0 16 16"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
              >
                <path d="m4 4 8 8m0-8-8 8" />
              </svg>
            </button>
          </span>
        ))}
        <input
          ref={input}
          id={`${name}-entry`}
          aria-label={label}
          type="text"
          inputMode={email ? "email" : "text"}
          autoComplete="off"
          value={draft}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          onBlur={() => {
            if (draft.trim()) {
              addTokens([draft]);
              setDraft("");
            }
          }}
          placeholder={email ? "Thêm email" : "Thêm kỹ năng"}
          className="min-w-0 flex-1 focus-visible:outline-2 focus-visible:outline-accent border-0 bg-transparent p-1 text-sm font-normal outline-none"
        />
      </div>
      <input type="hidden" name={name} value={value} />
    </div>
  );
}
