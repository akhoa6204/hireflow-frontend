/** Compact inline select: "Label: value" in one bordered box. */
export function FilterSelect({
  label,
  value,
  options,
  onChange,
  emptyLabel = "Tất cả",
}: {
  label: string;
  value: string;
  options: [string, string][];
  onChange: (value: string) => void;
  emptyLabel?: string;
}) {
  return (
    <label className="inline-flex min-h-9 items-center gap-1.5 border border-line bg-white px-3 text-sm text-muted focus-within:outline-2 focus-within:outline-accent">
      <span className="whitespace-nowrap">{label}:</span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="min-w-0 cursor-pointer appearance-none border-0 bg-transparent pr-1 font-semibold text-ink outline-none"
      >
        <option value="">{emptyLabel}</option>
        {options.map(([key, text]) => (
          <option key={key} value={key}>{text}</option>
        ))}
      </select>
      <svg aria-hidden="true" viewBox="0 0 16 16" className="size-3.5 shrink-0 text-ink"><path d="m4 6 4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.6" /></svg>
    </label>
  );
}

export function SearchBox({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return (
    <label className="inline-flex min-h-9 w-full items-center gap-2 border border-line bg-white px-3 focus-within:outline-2 focus-within:outline-accent sm:w-72">
      <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4 shrink-0 text-muted"><circle cx="7" cy="7" r="4.5" fill="none" stroke="currentColor" strokeWidth="1.5" /><path d="m10.5 10.5 3 3" stroke="currentColor" strokeWidth="1.5" /></svg>
      <span className="sr-only">{label}</span>
      <input
        type="search"
        value={value}
        maxLength={120}
        placeholder={label}
        onChange={(event) => onChange(event.target.value)}
        className="min-w-0 flex-1 border-0 bg-transparent text-sm text-ink outline-none placeholder:text-muted"
      />
    </label>
  );
}
