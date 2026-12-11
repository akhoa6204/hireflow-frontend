import { NavLink } from "react-router-dom";
import { policyLinks } from "../publicConfig";

export function LegalNav() {
  return (
    <nav aria-label="Chính sách và dữ liệu" className="self-start lg:sticky lg:top-6">
      <ol className="m-0 flex list-none flex-wrap gap-x-6 gap-y-1 border-t border-ink p-0 pt-3 lg:flex-col lg:gap-0">
        {policyLinks.map(([path, label], index) => (
          <li key={path}>
            <NavLink
              to={path}
              className={({ isActive }) =>
                `flex min-h-11 items-center gap-3 text-[0.9375rem] no-underline lg:border-b lg:border-line ${isActive ? "font-bold text-accent" : "font-medium text-ink hover:text-accent"}`
              }
            >
              <span aria-hidden="true" className="font-mono text-xs text-muted">{String(index + 1).padStart(2, "0")}</span>
              {label}
            </NavLink>
          </li>
        ))}
      </ol>
    </nav>
  );
}
