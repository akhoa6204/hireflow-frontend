import {
  useId,
  useRef, type ReactNode
} from "react";
import { type Choice } from "./selection";

export function Tabs({
  options,
  value,
  onChange,
  label,
}: {
  options: (Choice & { content: ReactNode })[];
  value: string;
  onChange: (value: string) => void;
  label: string;
}) {
  const id = useId();
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const enabled = options
    .map((option, index) => (option.disabled ? -1 : index))
    .filter((index) => index >= 0);
  const selected = options.findIndex(
    (option) => option.value === value && !option.disabled,
  );
  return (
    <>
      <div className="flex overflow-auto gap-1 border-b border-line [&_button]:flex-none [&_button]:bg-transparent [&_button]:text-muted [&_button]:rounded-[0.55rem_0.55rem_0_0] [&_button]:[border-bottom:3px_solid_transparent] [&_button[aria-selected=true]]:text-accent-hover [&_button[aria-selected=true]]:border-b-accent [&_button[aria-selected=true]]:bg-accent-soft" role="tablist" aria-label={label}>
        {options.map((option, index) => (
          <button
            type="button"
            role="tab"
            key={option.value}
            id={`${id}-tab-${index}`}
            ref={(element) => {
              buttons.current[index] = element;
            }}
            aria-selected={selected === index}
            aria-controls={`${id}-panel-${index}`}
            disabled={option.disabled}
            tabIndex={index === (selected < 0 ? enabled[0] : selected) ? 0 : -1}
            onClick={() => onChange(option.value)}
            onKeyDown={(event) => {
              const current = enabled.indexOf(index);
              const next =
                event.key === "Home"
                  ? enabled[0]
                  : event.key === "End"
                    ? enabled.at(-1)
                    : event.key === "ArrowRight"
                      ? enabled[(current + 1) % enabled.length]
                      : event.key === "ArrowLeft"
                        ? enabled[
                        (current - 1 + enabled.length) % enabled.length
                        ]
                        : undefined;
              if (next === undefined) return;
              event.preventDefault();
              buttons.current[next]?.focus();
              onChange(options[next].value);
            }} className="font-[inherit] min-h-10 py-2 px-[0.9rem] border border-transparent rounded-[0.55rem] bg-accent text-white text-[0.875rem] font-[650] cursor-pointer enabled:hover:brightness-93 disabled:opacity-55 disabled:cursor-not-allowed focus-visible:outline-3 focus-visible:outline-[#2d92ad] focus-visible:outline-offset-2"
          >
            {option.label}
          </button>
        ))}
      </div>
      {options.map((option, index) => (
        <div
          key={option.value}
          className="py-[0.85rem]"
          role="tabpanel"
          id={`${id}-panel-${index}`}
          aria-labelledby={`${id}-tab-${index}`}
          hidden={selected !== index}
          tabIndex={0}
        >
          {option.content}
        </div>
      ))}
    </>
  );
}
