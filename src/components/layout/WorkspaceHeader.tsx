import { Link } from "react-router-dom";
import { Notifications } from "./Notifications";
import { WorkspaceIcon } from "./WorkspaceIcon";
import { WorkspaceBreadcrumbs } from "./WorkspaceBreadcrumbs";
import { WorkspaceSearch } from "./WorkspaceSearch";
import { BrandLogo } from "../branding/BrandLogo";
import { roleLabels } from "../../lib/labels";
import type { useWorkspaceLayout } from "./useWorkspaceLayout";

const square =
  "inline-grid size-9 shrink-0 cursor-pointer place-items-center border border-line bg-surface p-0 text-ink hover:border-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-50";

export function WorkspaceHeader({ model }: { model: ReturnType<typeof useWorkspaceLayout> }) {
  const { mobileOpen, toggleNavigation, closeNavigation, canConnectGoogle, user, action, logOut } = model;
  const initials = user.fullName
    .trim()
    .split(/\s+/)
    .slice(-2)
    .map((part) => part[0])
    .join("");

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-line bg-surface px-4 md:px-6 xl:px-8">
      <button
        type="button"
        className={`${square} lg:hidden`}
        aria-label={mobileOpen ? "Đóng điều hướng" : "Điều hướng"}
        aria-expanded={mobileOpen}
        aria-controls="workspace-navigation"
        onClick={toggleNavigation}
      >
        <WorkspaceIcon name={mobileOpen ? "close" : "menu"} />
      </button>
      <Link to="/dashboard" onClick={closeNavigation} aria-label="HireFlow tổng quan" className="shrink-0 lg:hidden">
        <BrandLogo size={30} className="max-sm:hidden" />
        <BrandLogo symbolOnly size={30} className="sm:hidden" />
      </Link>
      <div className="hidden min-w-0 flex-1 lg:block">
        <WorkspaceBreadcrumbs model={model} />
      </div>
      <div className="ml-auto flex shrink-0 items-center gap-2">
        <WorkspaceSearch onNavigate={closeNavigation} />
        {user.role !== "ADMIN" && (
          <Link
            to="/applications/new"
            onClick={closeNavigation}
            className="inline-flex h-9 shrink-0 items-center whitespace-nowrap gap-1.5 bg-accent px-3 text-sm font-semibold text-white no-underline hover:bg-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <WorkspaceIcon name="add" />
            <span className="max-xl:sr-only">Thêm ứng viên</span>
          </Link>
        )}
        {canConnectGoogle && <Notifications key={user.id} userId={user.id} onOpen={closeNavigation} />}
        <Link
          to="/profile"
          onClick={closeNavigation}
          aria-label={`Hồ sơ của ${user.fullName}`}
          className="flex items-center gap-2 p-0.5 text-ink no-underline hover:bg-canvas focus-visible:outline-2 focus-visible:outline-accent"
        >
          <span className="grid size-9 place-items-center bg-accent-soft text-xs font-bold text-accent" aria-hidden="true">
            {initials}
          </span>
          <span className="hidden max-w-40 text-left leading-tight xl:block">
            <strong className="block truncate text-sm">{user.fullName}</strong>
            <span className="block truncate text-xs text-muted">{roleLabels[user.role]}</span>
          </span>
        </Link>
        <button
          type="button"
          className={`${square} max-sm:hidden`}
          disabled={action.busy}
          onClick={logOut}
          aria-label="Đăng xuất"
          title="Đăng xuất"
        >
          <WorkspaceIcon name="logout" />
        </button>
      </div>
    </header>
  );
}
