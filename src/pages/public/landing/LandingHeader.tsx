import { Link } from "react-router-dom";
import { chapters, landingContainer } from "./landingContent";

export function LandingHeader() {
  return (
    <header className="border-b border-ink">
      <div className={`${landingContainer} flex flex-wrap items-center justify-between gap-4 py-5`}>
        <Link to="/" aria-label="HireFlow home" className="flex">
          <img className="block w-33" src="/branding/hireflow-logo.svg" alt="HireFlow" width="132" height="37" />
        </Link>
        <nav aria-label="Các bước" className="hidden flex-wrap gap-7 font-mono text-[0.8125rem] font-medium md:flex">
          {chapters.map(({ id, index, word }) => (
            <a key={id} href={`#${id}`} className="text-ink no-underline hover:text-accent">
              {index.slice(0, 2)} {word.replace(".", "")}
            </a>
          ))}
          <a href="#du-lieu" className="text-ink no-underline hover:text-accent">Dữ liệu</a>
        </nav>
        <Link
          to="/login"
          className="inline-flex min-h-11 items-center gap-1.5 border border-ink px-4.5 text-sm font-semibold text-ink no-underline hover:bg-ink hover:text-white"
        >
          Đăng nhập <span aria-hidden="true">→</span>
        </Link>
      </div>
    </header>
  );
}
