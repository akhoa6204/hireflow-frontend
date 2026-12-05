import {
  Link,
  NavLink
} from "react-router-dom";
import { BrandLogo } from "../branding/BrandLogo";
import { WorkspaceIcon } from "./WorkspaceIcon";

const navigationGroups = [
  { label: "Tổng quan", paths: ["/dashboard"] },
  { label: "Tổ chức", paths: ["/users", "/groups", "/team"] },
  {
    label: "Tuyển dụng",
    paths: [
      "/jobs",
      "/applications",
      "/interviews",
      "/talent-pool",
      "/reports",
    ],
  },
  { label: "Kênh tiếp nhận", paths: ["/forms", "/inbox"] },
  { label: "Tài khoản", paths: ["/system-config", "/profile"] },
];

import type { useWorkspaceLayout } from "./useWorkspaceLayout";

export function WorkspaceSidebar({ model }: { model: ReturnType<typeof useWorkspaceLayout> }) {
  const {
    user,
    mobileOpen,
    compact,
    allowed,
    closeNavigation,
    toggleCompact,
  } = model;

  return (
    <aside
      id="workspace-navigation"
      data-open={mobileOpen}
      className="fixed bottom-0 left-0 top-16 z-20 hidden w-60 max-w-[85vw] overflow-y-auto overscroll-contain max-lg:pb-[max(1.25rem,env(safe-area-inset-bottom))] border-r border-line bg-surface px-3 py-5 text-ink data-[open=true]:block lg:sticky lg:bottom-auto lg:top-0 lg:block lg:h-dvh lg:w-auto"
    >
      <div
        className={
          "mb-8 flex min-h-11 items-center justify-between gap-1 px-2 " +
          (compact ? "lg:flex-col lg:gap-3 lg:px-0" : "")
        }
      >
        <Link
          to="/dashboard"
          className="rounded focus-visible:outline-2 focus-visible:outline-accent"
          onClick={closeNavigation}
        >
          <BrandLogo
            tagline
            size={44}
            className={compact ? "lg:hidden" : ""}
          />
          {compact && (
            <BrandLogo symbolOnly size={40} className="hidden lg:block" />
          )}
        </Link>
        <button
          type="button"
          className="hidden size-8 shrink-0 cursor-pointer place-items-center rounded-lg border border-line bg-surface p-0 text-ink hover:bg-canvas focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent lg:grid"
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
          if (user.role === "ADMIN" && paths.includes("/jobs")) return null;
          const links = allowed.filter(([path]) => paths.includes(path));
          if (!links.length) return null;
          return (
            <div key={label} className="grid gap-1">
              <p
                className={
                  "m-0 px-3 pb-1 text-[11px] font-bold uppercase tracking-widest text-muted " +
                  (compact ? "lg:sr-only" : "")
                }
              >
                {label}
              </p>
              {links.map(([path, label]) => (
                <NavLink
                  key={path}
                  to={path}
                  title={compact ? label : undefined}
                  onClick={closeNavigation}
                  className={
                    "flex min-h-10 items-center gap-3 rounded-lg px-3 text-sm font-semibold text-slate-600 no-underline hover:bg-canvas hover:text-ink focus-visible:outline-2 focus-visible:outline-accent aria-[current=page]:bg-accent-soft aria-[current=page]:text-accent " +
                    (compact ? "lg:justify-center lg:px-0" : "")
                  }
                >
                  <WorkspaceIcon name={path} />
                  <span className={compact ? "lg:sr-only" : ""}>{label}</span>
                </NavLink>
              ))}
            </div>
          );
        })}
      </nav>
    </aside>
  );
}
