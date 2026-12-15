import { Link, NavLink } from "react-router-dom";
import { BrandLogo } from "../branding/BrandLogo";
import { WorkspaceIcon } from "./WorkspaceIcon";
import { navigationGroups } from "./navigationGroups";
import type { useWorkspaceLayout } from "./useWorkspaceLayout";

export function WorkspaceSidebar({ model }: { model: ReturnType<typeof useWorkspaceLayout> }) {
  const { mobileOpen, compact, allowed, closeNavigation, toggleCompact, healthy, googleWarning, canConnectGoogle } = model;

  return (
    <aside
      id="workspace-navigation"
      data-open={mobileOpen}
      className="fixed bottom-0 left-0 top-16 z-20 hidden w-64 max-w-[85vw] flex-col overflow-y-auto overscroll-contain border-r border-accent bg-surface px-3 py-5 text-ink data-[open=true]:flex max-md:pb-24 lg:sticky lg:bottom-auto lg:top-0 lg:flex lg:h-dvh lg:w-auto"
    >
      <div
        className={
          "mb-6 flex min-h-11 items-center justify-between gap-1 px-2 " +
          (compact ? "lg:flex-col lg:gap-3 lg:px-0" : "")
        }
      >
        <Link
          to="/dashboard"
          className="focus-visible:outline-2 focus-visible:outline-accent"
          onClick={closeNavigation}
          aria-label="HireFlow tổng quan"
        >
          <BrandLogo size={36} className={compact ? "lg:hidden" : ""} />
          {compact && <BrandLogo symbolOnly size={36} className="hidden lg:block" />}
        </Link>
        <button
          type="button"
          className="hidden size-8 shrink-0 cursor-pointer place-items-center border border-line bg-surface p-0 text-ink hover:border-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent lg:grid"
          aria-label={compact ? "Mở rộng thanh bên" : "Thu gọn thanh bên"}
          title={compact ? "Mở rộng thanh bên" : "Thu gọn thanh bên"}
          aria-controls="workspace-navigation"
          aria-expanded={!compact}
          onClick={toggleCompact}
        >
          <WorkspaceIcon name="menu" />
        </button>
      </div>
      <nav aria-label="Điều hướng chính" className="grid gap-5">
        {navigationGroups.map(({ label, paths }) => {
          const links = allowed.filter(([path]) => paths.includes(path));
          if (!links.length) return null;
          return (
            <div key={label} className="grid gap-0.5">
              <p
                className={
                  "m-0 px-3 pb-1.5 font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-muted " +
                  (compact ? "lg:sr-only" : "")
                }
              >
                {label}
              </p>
              {links.map(([path, linkLabel]) => (
                <NavLink
                  key={path}
                  to={path}
                  title={compact ? linkLabel : undefined}
                  onClick={closeNavigation}
                  className={
                    "flex min-h-10 items-center gap-3 px-3 text-sm font-medium text-ink no-underline hover:bg-canvas focus-visible:outline-2 focus-visible:outline-accent aria-[current=page]:bg-accent aria-[current=page]:font-semibold aria-[current=page]:text-white " +
                    (compact ? "lg:justify-center lg:px-0" : "")
                  }
                >
                  <WorkspaceIcon name={path} />
                  <span className={compact ? "lg:sr-only" : ""}>{linkLabel}</span>
                </NavLink>
              ))}
            </div>
          );
        })}
      </nav>
      {canConnectGoogle && (
        <Link
          to="/profile#google"
          onClick={closeNavigation}
          className={
            "mt-auto flex items-center gap-2 border-t border-line px-3 pt-4 text-xs text-muted no-underline hover:text-ink " +
            (compact ? "lg:justify-center lg:px-0" : "")
          }
        >
          <span
            aria-hidden="true"
            className={`size-2 shrink-0 ${healthy ? "bg-accent" : googleWarning ? "bg-amber-600" : "bg-slate-400"}`}
          />
          <span className={compact ? "lg:sr-only" : ""}>
            {healthy ? "Google Workspace đã kết nối" : googleWarning ? "Kiểm tra kết nối Google" : "Chưa kết nối Google"}
          </span>
        </Link>
      )}
    </aside>
  );
}
