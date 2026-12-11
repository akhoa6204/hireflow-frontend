import { Link } from "react-router-dom";
import { Chip, type Tone } from "./StageChip";
import { EmptyRow } from "./Section";

export type Task = {
  key: string;
  tag: string;
  tone: Tone;
  title: string;
  meta?: string;
  alert?: string;
  action: { to: string; label: string };
};

/** "Việc cần làm" rows: a tag, a title with context, and one action link. */
export function TaskList({ tasks, empty }: { tasks: Task[]; empty: string }) {
  if (!tasks.length) return <EmptyRow>{empty}</EmptyRow>;
  return (
    <ul className="m-0 list-none p-0">
      {tasks.map((task) => (
        <li key={task.key} className="grid grid-cols-[6.5rem_minmax(0,1fr)] items-center gap-x-3 gap-y-1 border-b border-line py-3 sm:grid-cols-[6.5rem_minmax(0,1fr)_auto]">
          <span><Chip tone={task.tone}>{task.tag}</Chip></span>
          <div className="min-w-0">
            <p className="m-0 line-clamp-2 text-sm font-semibold text-ink">{task.title}</p>
            {(task.meta || task.alert) && (
              <p className="m-0 truncate text-xs text-muted">
                {task.meta}
                {task.alert && <span className="font-semibold text-red-700">{task.meta ? " · " : ""}{task.alert}</span>}
              </p>
            )}
          </div>
          <Link
            to={task.action.to}
            className="col-start-2 justify-self-start whitespace-nowrap text-sm font-semibold text-accent no-underline hover:underline sm:col-start-auto sm:justify-self-end"
          >
            {task.action.label} →
          </Link>
        </li>
      ))}
    </ul>
  );
}
