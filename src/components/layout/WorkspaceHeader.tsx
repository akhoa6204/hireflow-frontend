import {
  Link
} from "react-router-dom";
import { Notifications } from "./Notifications";
import { WorkspaceIcon } from "./WorkspaceIcon";
import { Button } from "../ui";

import { WorkspaceBreadcrumbs } from "./WorkspaceBreadcrumbs";

import type { useWorkspaceLayout } from "./useWorkspaceLayout";

export function WorkspaceHeader({ model }: { model: ReturnType<typeof useWorkspaceLayout> }) {
  const {
    mobileOpen,
    toggleNavigation,
    closeNavigation,
    canConnectGoogle,
    user,
    healthy,
    googleWarning,
    action,
    logOut,
  } = model;

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-line bg-surface px-4 md:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <Button
          type="button"
          variant="secondary"
          className="lg:hidden"
          aria-label={mobileOpen ? "Đóng điều hướng" : "Điều hướng"}
          aria-expanded={mobileOpen}
          aria-controls="workspace-navigation"
          onClick={toggleNavigation}
        >
          <WorkspaceIcon name={mobileOpen ? "close" : "menu"} />
        </Button>
        <WorkspaceBreadcrumbs model={model} />
      </div>
      <div className="flex shrink-0 items-center gap-2 sm:gap-3">
        {canConnectGoogle && <Notifications key={user.id} userId={user.id} onOpen={closeNavigation} />}
        {canConnectGoogle && (
          <Link
            to="/profile#google"
            onClick={closeNavigation}
            aria-label={
              healthy
                ? "Gmail đã kết nối"
                : googleWarning || "Kiểm tra kết nối Google"
            }
            className={`relative inline-flex size-9 items-center justify-center gap-2 rounded-lg border text-sm font-semibold no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:w-auto sm:px-3 ${healthy ? "border-line bg-canvas text-accent" : googleWarning ? "border-amber-200 bg-amber-50 text-amber-900" : "border-line bg-canvas text-muted"}`}
          >
            <WorkspaceIcon name="/inbox" />
            <span className="hidden sm:inline">
              {healthy
                ? "Gmail đã kết nối"
                : googleWarning
                  ? "Kiểm tra Gmail"
                  : "Gmail"}
            </span>
            <span
              aria-hidden="true"
              className={`absolute right-1 top-1 size-2 rounded-full ring-2 ring-surface sm:static sm:ring-0 ${healthy ? "bg-accent" : googleWarning ? "bg-amber-600" : "bg-slate-400"}`}
            />
          </Link>
        )}
        <Link
          to="/profile"
          onClick={closeNavigation}
          aria-label={`Hồ sơ của ${user.fullName}`}
          className="flex items-center gap-2 rounded-lg p-1 text-ink no-underline hover:bg-canvas focus-visible:outline-2 focus-visible:outline-accent"
        >
          <span
            className="grid size-9 place-items-center rounded-full bg-accent-soft text-sm font-bold text-accent"
            aria-hidden="true"
          >
            {user.fullName
              .trim()
              .split(/\s+/)
              .slice(-2)
              .map((part) => part[0])
              .join("")}
          </span>
          <strong className="hidden max-w-44 truncate text-sm md:block">
            {user.fullName}
          </strong>
        </Link>
        <Button
          variant="secondary"
          type="button"
          disabled={action.busy}
          onClick={logOut}
          aria-label="Đăng xuất"
          title="Đăng xuất"
        >
          <WorkspaceIcon name="logout" />
        </Button>
      </div>
    </header>
  );
}
