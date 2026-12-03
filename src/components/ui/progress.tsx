export function Progress({
  label,
  value,
  max = 100,
}: {
  label: string;
  value?: number;
  max?: number;
}) {
  return <progress aria-label={label} value={value} max={max} className="block h-2 w-full appearance-none overflow-hidden rounded-full border-0 bg-accent-soft accent-accent [&::-webkit-progress-bar]:bg-accent-soft [&::-webkit-progress-value]:rounded-full [&::-webkit-progress-value]:bg-accent [&::-moz-progress-bar]:bg-accent" />;
}
