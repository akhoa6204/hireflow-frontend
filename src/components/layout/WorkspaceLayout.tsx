import { Link, Outlet } from "react-router-dom";
import { WorkspaceHeader } from "./WorkspaceHeader";
import { WorkspaceSidebar } from "./WorkspaceSidebar";
import { WorkspaceBottomNav } from "./WorkspaceBottomNav";
import { useWorkspaceLayout } from "./useWorkspaceLayout";

export function WorkspaceLayout() {
  const model = useWorkspaceLayout();
  return (
    <div
      onKeyDown={(event) => {
        if (event.key === "Escape") model.closeNavigation();
      }}
      className={`erp min-h-dvh bg-white accent-accent lg:grid ${model.compact
        ? "lg:grid-cols-[4.5rem_minmax(0,1fr)]"
        : "lg:grid-cols-[var(--spacing-sidebar)_minmax(0,1fr)]"
      }`}
    >
      <WorkspaceSidebar model={model} />
      {model.mobileOpen && (
        <button
          type="button"
          aria-hidden="true"
          tabIndex={-1}
          onClick={model.closeNavigation}
          className="fixed inset-0 top-16 z-10 border-0 bg-ink/30 lg:hidden"
        />
      )}
      <div className="min-w-0">
        <WorkspaceHeader model={model} />
        <main className="mx-auto max-w-368 p-4 pb-24 sm:p-6 md:pb-8 xl:px-10 xl:py-8">

          {model.googleWarning && model.pathname !== "/profile" && (
            <div
              role="status"
              className="mb-4 grid gap-2 border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950 sm:flex sm:items-center sm:justify-between"
            >
              <p className="m-0">{model.googleWarning}</p>
              <Link
                to="/profile#google"
                className="shrink-0 font-semibold text-amber-950 underline underline-offset-2"
              >
                Quản lý kết nối
              </Link>
            </div>
          )}
          <Outlet />
        </main>
      </div>
      <WorkspaceBottomNav model={model} />
    </div>
  );
}
