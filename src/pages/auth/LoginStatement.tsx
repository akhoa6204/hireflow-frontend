import { heroWords } from "../public/landing/landingContent";
import { monoLabel } from "../public/shell";

/** Left column of the login page: the four product verbs from the home page. */
export function LoginStatement() {
  return (
    <section aria-label="HireFlow" className="hidden min-w-0 flex-col justify-between border-r border-ink py-14 pr-12 md:flex">
      <p className={monoLabel}>HIREFLOW · KHÔNG GIAN TUYỂN DỤNG</p>
      <ul aria-hidden="true" className="m-0 my-10 list-none p-0">
        {heroWords.map(({ word, highlight }) => (
          <li
            key={word}
            className={`border-b border-line text-[clamp(3.75rem,8vw,8rem)] leading-[1.04] font-black tracking-[-0.06em] ${highlight ? "text-accent" : "text-ink"}`}
          >
            {word}
          </li>
        ))}
      </ul>
      <p className={monoLabel}>Nhận hồ sơ · Sàng lọc · Phỏng vấn · Quyết định</p>
    </section>
  );
}
