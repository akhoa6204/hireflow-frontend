export function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: [T, string][];
  onChange: (value: T) => void;
}) {
  return (
    <div role="group" aria-label={label} className="inline-flex border border-line">
      {options.map(([key, text]) => (
        <button
          key={key}
          type="button"
          aria-pressed={value === key}
          onClick={() => onChange(key)}
          className="min-h-9 border-y-0 border-r-0 border-l border-solid border-line bg-white px-3 text-sm font-semibold text-ink first:border-l-0 hover:bg-canvas focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent aria-pressed:bg-accent aria-pressed:text-white"
        >
          {text}
        </button>
      ))}
    </div>
  );
}
