import {
  Link
} from "react-router-dom";

import type { useWorkspaceLayout } from "./useWorkspaceLayout";

export function WorkspaceBreadcrumbs({ model }: { model: ReturnType<typeof useWorkspaceLayout> }) {
  const {
    isDetail,
    parentPath,
    parentLabel,
    currentLabel,
  } = model;

  return (
    <nav
      aria-label="Đường dẫn trang"
      className="min-w-0 text-sm text-muted"
    >
      <ol className="m-0 flex min-w-0 list-none items-center gap-2 p-0">
        <li className="hidden shrink-0 sm:block">
          <Link
            to="/dashboard"
            className="rounded text-muted no-underline hover:text-accent hover:underline focus-visible:outline-2 focus-visible:outline-accent"
          >
            Không gian làm việc
          </Link>
        </li>
        <li aria-hidden="true" className="hidden sm:block">
          /
        </li>
        {isDetail && parentPath && (
          <>
            <li className="shrink-0">
              <Link
                to={parentPath}
                className="rounded font-medium text-accent no-underline hover:underline focus-visible:outline-2 focus-visible:outline-accent"
              >
                {parentLabel}
              </Link>
            </li>
            <li aria-hidden="true">/</li>
          </>
        )}
        <li
          aria-current="page"
          className="min-w-0 truncate font-semibold text-ink"
          title={currentLabel}
        >
          {currentLabel}
        </li>
      </ol>
    </nav>
  );
}
