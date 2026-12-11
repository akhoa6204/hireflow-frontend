import {
  useId,
  useState,
  type ComponentPropsWithoutRef,
  type ReactNode,
} from "react";
import { Button } from "./button";

import { ButtonGroup, type Choice } from "./button-controls";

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
      <input {...props} list={id} className={["font-[inherit] min-w-0 w-full py-[0.55rem] px-[0.7rem] border border-[#c8d4e0] rounded-[0.55rem] in-[.erp]:rounded-none bg-white text-ink [&[type=checkbox]]:w-auto [&[type=checkbox]]:accent-accent [&[type=range]]:accent-accent [&[type=range]]:px-0 focus-visible:outline-3 focus-visible:outline-[#2d92ad] focus-visible:outline-offset-2", props.className].filter(Boolean).join(" ")} />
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
            }} className="font-[inherit] min-w-0 w-full py-[0.55rem] px-[0.7rem] border border-[#c8d4e0] rounded-[0.55rem] in-[.erp]:rounded-none bg-white text-ink [&[type=checkbox]]:w-auto [&[type=checkbox]]:accent-accent [&[type=range]]:accent-accent [&[type=range]]:px-0 focus-visible:outline-3 focus-visible:outline-[#2d92ad] focus-visible:outline-offset-2"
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
