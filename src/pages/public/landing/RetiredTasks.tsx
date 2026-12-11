import { publicContainer } from "../shell";
import { retiredTasks } from "./landingContent";

export function RetiredTasks() {
  return (
    <section aria-labelledby="retired-tasks-title" className="bg-ink text-white">
      <div className={`${publicContainer} py-24`}>
        <h2 id="retired-tasks-title" className="m-0 font-mono text-[0.8125rem] font-medium text-slate-400">VÀ BẠN KHÔNG CẦN THÊM</h2>
        <ul className="m-0 mt-5 flex list-none flex-col p-0">
          {retiredTasks.map((task) => (
            <li
              key={task}
              className="text-[clamp(2.25rem,6vw,4.5rem)] leading-[1.12] font-extrabold tracking-[-0.04em] text-slate-500 line-through decoration-mint decoration-[5px]"
            >
              {task}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
