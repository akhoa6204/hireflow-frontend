import { Link } from "react-router-dom";
import { policyLinks, supportEmail } from "../publicConfig";
import { publicContainer } from "./publicStyles";

export function PublicFooter() {
  return (
    <footer className="border-t border-line bg-white">
      <div className={`${publicContainer} flex flex-wrap items-center justify-between gap-4 pt-4.5 pb-8 font-mono text-xs text-muted`}>
        <span>© {new Date().getFullYear()} HireFlow</span>
        <nav aria-label="Chính sách" className="flex flex-wrap gap-5">
          {policyLinks.map(([path, label]) => (
            <Link key={path} to={path} className="text-muted hover:text-ink">{label}</Link>
          ))}
          <a href={`mailto:${supportEmail}`} className="text-muted hover:text-ink">Hỗ trợ</a>
        </nav>
      </div>
    </footer>
  );
}
