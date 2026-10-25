import {
  useId,
  useState,
  type ComponentPropsWithoutRef,
  type ReactNode,
} from "react";
import { Button } from "./button";

export type Choice = { value: string; label: string; disabled?: boolean };

export function ButtonGroup({
  className,
  ...props
}: ComponentPropsWithoutRef<"div">) {
  return (
    <div
      role="group"
      {...props}
      className={["ui-button-group flex items-center gap-2 flex-wrap", className].filter(Boolean).join(" ")}
    />
  );
}

export function ToggleButton({
  pressed,
  ...props
}: ComponentPropsWithoutRef<"button"> & { pressed: boolean }) {
  return (
    <Button
      type="button"
      variant={pressed ? "primary" : "secondary"}
      {...props}
      aria-pressed={pressed}
    />
  );
}

export function IconButton({
  label,
  ...props
}: ComponentPropsWithoutRef<"button"> & { label: string }) {
  return (
    <Button
      type="button"
      variant="secondary"
      {...props}
      aria-label={label}
      className={`ui-icon-button inline-grid place-items-center p-0 w-10 ${props.className ?? ""}`}
    />
  );
}

export function Fab({
  label,
  ...props
}: ComponentPropsWithoutRef<"button"> & { label: string }) {
  return (
    <Button
      type="button"
      {...props}
      aria-label={label}
      className={`inline-grid place-items-center p-0 w-10 w-[3.2rem] min-h-[3.2rem] rounded-2xl [box-shadow:0_5px_18px_#10263726] ${props.className ?? ""}`}
    />
  );
}

export function NumberField({
  label,
  ...props
}: Omit<ComponentPropsWithoutRef<"input">, "type"> & { label: ReactNode }) {
  return (
    <label className="flex flex-col gap-[0.3rem] text-[0.875rem] font-[650] [&:has(input[type=checkbox])]:flex-row [&:has(input[type=checkbox])]:items-center">
      {label}
      <input {...props} type="number" className={["font-[inherit] min-w-0 w-full py-[0.55rem] px-[0.7rem] border border-[#c8d4e0] rounded-[0.55rem] bg-white text-ink [&[type=checkbox]]:w-auto [&[type=checkbox]]:accent-accent [&[type=range]]:accent-accent [&[type=range]]:px-0 focus-visible:outline-3 focus-visible:outline-[#2d92ad] focus-visible:outline-offset-2", props.className].filter(Boolean).join(" ")} />
    </label>
  );
}

export function Radio(props: Omit<ComponentPropsWithoutRef<"input">, "type">) {
  return <input {...props} type="radio" className={["font-[inherit] min-w-0 w-full py-[0.55rem] px-[0.7rem] border border-[#c8d4e0] rounded-[0.55rem] bg-white text-ink [&[type=checkbox]]:w-auto [&[type=checkbox]]:accent-accent [&[type=range]]:accent-accent [&[type=range]]:px-0 focus-visible:outline-3 focus-visible:outline-[#2d92ad] focus-visible:outline-offset-2", props.className].filter(Boolean).join(" ")} />;
}

export function RadioGroup({
  label,
  name,
  options,
  value,
  onChange,
  required,
}: {
  label: ReactNode;
  name?: string;
  options: Choice[];
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
}) {
  const id = useId();
  return (
    <fieldset className="m-0 min-w-0 p-3 border border-line rounded-panel [&_legend]:px-[0.35rem] [&_legend]:font-[650]">
      <legend>{label}</legend>
      {options.map((option) => (
        <label className="flex flex-col gap-[0.3rem] text-[0.875rem] font-[650] [&:has(input[type=checkbox])]:flex-row [&:has(input[type=checkbox])]:items-center flex items-center gap-2 flex-wrap flex-row [&_input]:flex-none [&_input]:w-auto [&_input]:accent-accent" key={option.value}>
          <Radio
            name={name ?? id}
            value={option.value}
            checked={value === option.value}
            disabled={option.disabled}
            required={required}
            onChange={() => onChange(option.value)}
          />
          {option.label}
        </label>
      ))}
    </fieldset>
  );
}

export function Switch({
  label,
  ...props
}: Omit<ComponentPropsWithoutRef<"input">, "type"> & { label: ReactNode }) {
  return (
    <label className="flex flex-col gap-[0.3rem] text-[0.875rem] font-[650] [&:has(input[type=checkbox])]:flex-row [&:has(input[type=checkbox])]:items-center flex items-center gap-2 flex-wrap flex-row [&_input]:flex-none [&_input]:w-auto [&_input]:accent-accent [&_input]:appearance-none [&_input]:cursor-pointer [&_input]:w-10 [&_input]:h-[1.35rem] [&_input]:p-[0.1rem] [&_input]:rounded-full [&_input]:bg-line [&_input::before]:content-[''] [&_input::before]:block [&_input::before]:w-4 [&_input::before]:h-4 [&_input::before]:rounded-full [&_input::before]:bg-white [&_input:checked]:bg-accent [&_input:checked::before]:[transform:translateX(1.05rem)] [&_input:disabled]:cursor-not-allowed [&_input:disabled]:opacity-50">
      <input {...props} type="checkbox" role="switch" className={["font-[inherit] min-w-0 w-full py-[0.55rem] px-[0.7rem] border border-[#c8d4e0] rounded-[0.55rem] bg-white text-ink [&[type=checkbox]]:w-auto [&[type=checkbox]]:accent-accent [&[type=range]]:accent-accent [&[type=range]]:px-0 focus-visible:outline-3 focus-visible:outline-[#2d92ad] focus-visible:outline-offset-2", props.className].filter(Boolean).join(" ")} />
      {label}
    </label>
  );
}

export function Slider({
  label,
  ...props
}: Omit<ComponentPropsWithoutRef<"input">, "type"> & { label: ReactNode }) {
  return (
    <label className="flex flex-col gap-[0.3rem] text-[0.875rem] font-[650] [&:has(input[type=checkbox])]:flex-row [&:has(input[type=checkbox])]:items-center">
      {label}
      <input {...props} type="range" className={["font-[inherit] min-w-0 w-full py-[0.55rem] px-[0.7rem] border border-[#c8d4e0] rounded-[0.55rem] bg-white text-ink [&[type=checkbox]]:w-auto [&[type=checkbox]]:accent-accent [&[type=range]]:accent-accent [&[type=range]]:px-0 focus-visible:outline-3 focus-visible:outline-[#2d92ad] focus-visible:outline-offset-2", props.className].filter(Boolean).join(" ")} />
    </label>
  );
}

export function Rating({
  label,
  value,
  onChange,
  max = 5,
  name,
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
  max?: number;
  name?: string;
}) {
  const id = useId();
  return (
    <fieldset className="m-0 min-w-0 p-3 border border-line rounded-panel [&_legend]:px-[0.35rem] [&_legend]:font-[650]">
      <legend>{label}</legend>
      <div className="flex gap-1 [&_label]:relative [&_label]:cursor-pointer [&_input]:absolute [&_input]:inset-0 [&_input]:w-full [&_input]:h-full [&_input]:m-0 [&_input]:opacity-0 [&_input]:cursor-[inherit] [&_span]:text-[1.5rem] [&_span]:text-muted [&_span[data-filled=true]]:text-[#976300] [&_input:focus-visible_+_span]:[outline:2px_solid_var(--color-accent)] [&_input:focus-visible_+_span]:rounded-[0.2rem] [&_input:disabled]:cursor-not-allowed [&_input:disabled]:opacity-50">
        {Array.from({ length: max }, (_, index) => index + 1).map((score) => (
          <label key={score} className="flex flex-col gap-[0.3rem] text-[0.875rem] font-[650] [&:has(input[type=checkbox])]:flex-row [&:has(input[type=checkbox])]:items-center">
            <Radio
              name={name ?? id}
              aria-label={`${score} / ${max}`}
              checked={score === value}
              value={score}
              onChange={() => onChange(score)}
            />
            <span aria-hidden="true" data-filled={score <= value}>
              ★
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function Autocomplete({
  label,
  suggestions,
  ...props
}: Omit<ComponentPropsWithoutRef<"input">, "list"> & {
  label: ReactNode;
  suggestions: string[];
}) {
  const id = useId();
  return (
    <label className="flex flex-col gap-[0.3rem] text-[0.875rem] font-[650] [&:has(input[type=checkbox])]:flex-row [&:has(input[type=checkbox])]:items-center">
      {label}
      <input {...props} list={id} className={["font-[inherit] min-w-0 w-full py-[0.55rem] px-[0.7rem] border border-[#c8d4e0] rounded-[0.55rem] bg-white text-ink [&[type=checkbox]]:w-auto [&[type=checkbox]]:accent-accent [&[type=range]]:accent-accent [&[type=range]]:px-0 focus-visible:outline-3 focus-visible:outline-[#2d92ad] focus-visible:outline-offset-2", props.className].filter(Boolean).join(" ")} />
      <datalist id={id}>
        {suggestions.map((value) => (
          <option key={value} value={value} />
        ))}
      </datalist>
    </label>
  );
}

export function TransferList({
  options,
  value,
  onChange,
  availableLabel = "Có thể chọn",
  selectedLabel = "Đã chọn",
}: {
  options: Choice[];
  value: string[];
  onChange: (value: string[]) => void;
  availableLabel?: string;
  selectedLabel?: string;
}) {
  const [marked, setMarked] = useState<string[]>([]);
  const selected = new Set(value);
  const available = options.filter((option) => !selected.has(option.value));
  const chosen = options.filter((option) => selected.has(option.value));
  const markedItems = options.filter(
    (option) => !option.disabled && marked.includes(option.value),
  );
  const toAdd = markedItems.filter((option) => !selected.has(option.value));
  const toRemove = markedItems.filter((option) => selected.has(option.value));
  const column = (title: string, items: Choice[]) => (
    <fieldset className="m-0 min-w-0 p-3 border border-line rounded-panel [&_legend]:px-[0.35rem] [&_legend]:font-[650]">
      <legend>{title}</legend>
      {items.map((option) => (
        <label key={option.value} className="flex flex-col gap-[0.3rem] text-[0.875rem] font-[650] [&:has(input[type=checkbox])]:flex-row [&:has(input[type=checkbox])]:items-center flex items-center gap-2 flex-wrap flex-row [&_input]:flex-none [&_input]:w-auto [&_input]:accent-accent">
          <input
            type="checkbox"
            disabled={option.disabled}
            checked={marked.includes(option.value)}
            onChange={(event) => {
              const checked = event.target.checked;
              setMarked((current) =>
                checked
                  ? [...current, option.value]
                  : current.filter((id) => id !== option.value),
              );
            }} className="font-[inherit] min-w-0 w-full py-[0.55rem] px-[0.7rem] border border-[#c8d4e0] rounded-[0.55rem] bg-white text-ink [&[type=checkbox]]:w-auto [&[type=checkbox]]:accent-accent [&[type=range]]:accent-accent [&[type=range]]:px-0 focus-visible:outline-3 focus-visible:outline-[#2d92ad] focus-visible:outline-offset-2"
          />
          {option.label}
        </label>
      ))}
    </fieldset>
  );
  return (
    <div className="grid [grid-template-columns:minmax(0,_1fr)_auto_minmax(0,_1fr)] items-start gap-3 [&_>_.ui-button-group]:justify-center [&_>_.ui-button-group]:self-center max-[600px]:grid-cols-1">
      {column(availableLabel, available)}
      <ButtonGroup aria-label="Di chuyển lựa chọn">
        <Button
          type="button"
          disabled={!toAdd.length}
          onClick={() => {
            onChange([...value, ...toAdd.map((option) => option.value)]);
            setMarked([]);
          }}
        >
          Thêm
        </Button>
        <Button
          type="button"
          variant="secondary"
          disabled={!toRemove.length}
          onClick={() => {
            const remove = new Set(toRemove.map((option) => option.value));
            onChange(value.filter((id) => !remove.has(id)));
            setMarked([]);
          }}
        >
          Bỏ
        </Button>
      </ButtonGroup>
      {column(selectedLabel, chosen)}
    </div>
  );
}
