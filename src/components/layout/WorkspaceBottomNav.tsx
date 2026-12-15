import { NavLink } from "react-router-dom";
import { WorkspaceIcon } from "./WorkspaceIcon";
import { bottomNavigation } from "./navigationGroups";
import type { useWorkspaceLayout } from "./useWorkspaceLayout";

const item =
  "flex min-h-14 flex-col items-center justify-center gap-1 border-t-2 border-transparent px-1 text-[11px] font-medium text-muted no-underline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent";

export function WorkspaceBottomNav({ model }: { model: ReturnType<typeof useWorkspaceLayout> }) {
  const { user, mobileOpen, toggleNavigation, closeNavigation } = model;
  return (
    <nav
      aria-label="Điều hướng nhanh"
      className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-accent bg-surface pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      {bottomNavigation[user.role].map(([path, label]) => (
        <NavLink
          key={path}
          to={path}
          onClick={closeNavigation}
          className={`${item} aria-[current=page]:border-accent aria-[current=page]:font-bold aria-[current=page]:text-accent`}
        >
          <WorkspaceIcon name={path} />
          {label}
        </NavLink>
      ))}
      <button
        type="button"
        aria-expanded={mobileOpen}
        aria-controls="workspace-navigation"
        onClick={toggleNavigation}
        className={`${item} cursor-pointer bg-transparent ${mobileOpen ? "border-accent font-bold text-accent" : ""}`}
      >
        <WorkspaceIcon name="menu" />
        Thêm
      </button>
    </nav>
  );
}
