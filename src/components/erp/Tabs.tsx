export function StatusTabs<T extends string>({
  label,
  value,
  tabs,
  onChange,
}: {
  label: string;
  value: T;
  tabs: [T, string, number | undefined][];
  onChange: (value: T) => void;
}) {
  return (
    <div role="tablist" aria-label={label} className="flex gap-1 overflow-x-auto border-b border-line">
      {tabs.map(([key, text, count]) => (
        <button
          key={key}
          type="button"
          role="tab"
          aria-selected={value === key}
          onClick={() => onChange(key)}
          className="-mb-px shrink-0 whitespace-nowrap border-0 border-b-2 border-solid border-transparent bg-transparent px-2 py-2.5 text-sm text-muted hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent aria-selected:border-accent aria-selected:font-semibold aria-selected:text-ink"
        >
          {text}
          {count !== undefined && <span className="ml-1.5 font-mono text-xs">{count}</span>}
        </button>
      ))}
    </div>
  );
}
