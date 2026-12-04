import { Button } from "./button";
import { type Choice } from "./selection";

export function BottomNavigation({
  options,
  value,
  onChange,
  label,
}: {
  options: Choice[];
  value: string;
  label: string;
  onChange: (value: string) => void;
}) {
  return (
    <nav className="flex items-center gap-2 flex-wrap" aria-label={label}>
      {options.map((option) => (
        <Button
          key={option.value}
          type="button"
          variant={value === option.value ? "primary" : "secondary"}
          disabled={option.disabled}
          aria-current={value === option.value ? "page" : undefined}
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </Button>
      ))}
    </nav>
  );
}

export function Stepper({
  steps,
  active,
  label = "Tiến độ",
}: {
  steps: string[];
  active: number;
  label?: string;
}) {
  return (
    <ol className="flex flex-wrap items-center gap-[0.6rem] list-none m-0 p-0 [&_li]:flex [&_li]:items-center [&_li]:gap-[0.4rem] [&_li_span]:grid [&_li_span]:place-items-center [&_li_span]:w-[1.6rem] [&_li_span]:h-[1.6rem] [&_li_span]:rounded-full [&_li_span]:bg-line [&_li:is([aria-current],[data-complete=true])_span]:bg-accent [&_li:is([aria-current],[data-complete=true])_span]:text-white" aria-label={label}>
      {steps.map((step, index) => (
        <li
          key={index}
          data-complete={index < active}
          aria-current={active === index ? "step" : undefined}
        >
          <span aria-hidden="true">{index < active ? "✓" : index + 1}</span>
          {step}
        </li>
      ))}
    </ol>
  );
}
