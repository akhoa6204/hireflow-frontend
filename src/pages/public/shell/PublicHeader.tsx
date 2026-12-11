import type { ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import { publicContainer } from "./publicStyles";

export function PublicHeader({ nav }: { nav?: ReactNode }) {
  const { pathname } = useLocation();
  return (
    <header className="border-b border-ink bg-white">
      <div className={`${publicContainer} flex min-h-[5.25rem] flex-wrap items-center justify-between gap-4 py-4`}>
        <Link to="/" aria-label="HireFlow home" className="flex">
          <img className="block w-33" src="/branding/hireflow-logo.svg" alt="HireFlow" width="132" height="37" />
        </Link>
        {nav}
        {pathname !== "/login" && (
          <Link
            to="/login"
            className="inline-flex min-h-11 items-center gap-1.5 border border-ink px-4.5 text-sm font-semibold text-ink no-underline hover:bg-ink hover:text-white"
          >
            Đăng nhập <span aria-hidden="true">→</span>
          </Link>
        )}
      </div>
    </header>
  );
}
