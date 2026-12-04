import { useEffect, useState } from "react";
import {
  Link,
  NavLink,
  Outlet,
  useLocation,
  matchPath,
} from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import {
  useGoogleConnection,
  googleConnectionWarning,
} from "../../hooks/useGoogleConnection";
import { useCurrentUser } from "../../hooks/useCurrentUser";
import { useAction, useData } from "../../hooks/useRequests";
import { BrandLogo } from "../branding/BrandLogo";
import { Notifications } from "./Notifications";
import { WorkspaceIcon } from "./WorkspaceIcon";
import { Button, Msg } from "../ui";
import { menu } from "../../routes/navigation";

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

const detailPages = [
  {
    path: "/applications",
    fallback: "Hồ sơ ứng viên",
    label: (data: any) => data?.candidate?.fullName,
  },
  {
    path: "/jobs",
    fallback: "Chi tiết công việc",
    label: (data: any) => data?.title,
  },
  {
    path: "/users",
    fallback: "Chi tiết tài khoản",
    label: (data: any) => data?.fullName,
  },
  {
    path: "/groups",
    fallback: "Chi tiết nhóm",
    label: (data: any) => data?.name,
  },
  {
    path: "/forms",
    fallback: "Chi tiết biểu mẫu",
    label: (data: any) => data?.title,
  },
];

export function WorkspaceLayout() {
  const user = useCurrentUser();
  const { logout } = useAuth();
  const canConnectGoogle = user.role !== "ADMIN";
  const google = useGoogleConnection(canConnectGoogle, true);
  const googleWarning = canConnectGoogle
    ? googleConnectionWarning(google.data, google.isError)
    : "";
  const healthy = google.data?.status === "CONNECTED" && !googleWarning;
  const { pathname, state } = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [compact, setCompact] = useState(false);
  useEffect(() => {
    if (!mobileOpen) return;
    const desktop = window.matchMedia("(min-width: 1024px)");
    const overflow = document.body.style.overflow;
    const closeOnDesktop = () => {
      if (desktop.matches) setMobileOpen(false);
    };
    closeOnDesktop();
    if (!desktop.matches) document.body.style.overflow = "hidden";
    desktop.addEventListener("change", closeOnDesktop);
    return () => {
      document.body.style.overflow = overflow;
      desktop.removeEventListener("change", closeOnDesktop);
    };
  }, [mobileOpen]);
  const action = useAction();
  const allowed = menu.filter((entry) => entry[3].includes(user.role));
  const detail = detailPages.find(({ path }) =>
    matchPath(path + "/:id", pathname),
  );
  const id = detail && matchPath(detail.path + "/:id", pathname)?.params.id;
  const section =
    detail?.path === "/users" && user.role === "HR_LEAD"
      ? "/team"
      : detail?.path;
  const page = allowed.find(
    ([path]) => path === section || matchPath(path, pathname),
  );
  const isDetail = Boolean(detail && id && page);
  const record = useData(
    id && detail ? `${detail.path}/${encodeURIComponent(id)}` : "",
    isDetail,
  );
  const listSearch =
    typeof state?.applicationListSearch === "string"
      ? state.applicationListSearch
      : "";
  const parentPath =
    detail?.path === "/applications" && listSearch
      ? `/applications?${listSearch}`
      : page?.[0];
  const parentLabel =
    page?.[0] === "/jobs" && user.role === "RECRUITER" ? "Vị trí được giao" : page?.[1];
  const currentLabel =
    isDetail && detail
      ? detail.label(record.data) || detail.fallback
      : (parentLabel ?? "Chi tiết");

  return (
    <div
      onKeyDown={(event) => {
        if (event.key === "Escape") setMobileOpen(false);
      }}
      className="min-h-dvh bg-canvas lg:grid"
      style={{
        gridTemplateColumns: compact
          ? "5rem minmax(0, 1fr)"
          : "var(--spacing-sidebar) minmax(0, 1fr)",
      }}
    >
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
            onClick={() => setMobileOpen(false)}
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
            onClick={() => setCompact(!compact)}
          >
            <WorkspaceIcon name="menu" />
          </button>
        </div>
        <nav aria-label="Điều hướng chính" className="grid gap-5">
          {navigationGroups.map(({ label, paths }) => {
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
                    onClick={() => setMobileOpen(false)}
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
      {mobileOpen && (
        <button
          type="button"
          aria-hidden="true"
          tabIndex={-1}
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 top-16 z-10 border-0 bg-sidebar/30 lg:hidden"
        />
      )}
      <div className="min-w-0">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-line bg-surface px-4 md:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <Button
              type="button"
              variant="secondary"
              className="lg:hidden"
              aria-label={mobileOpen ? "Đóng điều hướng" : "Điều hướng"}
              aria-expanded={mobileOpen}
              aria-controls="workspace-navigation"
              onClick={() => setMobileOpen(!mobileOpen)}
            >
              <WorkspaceIcon name={mobileOpen ? "close" : "menu"} />
            </Button>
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
          </div>
          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            {canConnectGoogle && <Notifications key={user.id} userId={user.id} onOpen={() => setMobileOpen(false)} />}
            {canConnectGoogle && (
              <Link
                to="/profile#google"
                onClick={() => setMobileOpen(false)}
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
              onClick={() => setMobileOpen(false)}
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
              onClick={() => void action.run(logout)}
              aria-label="Đăng xuất"
              title="Đăng xuất"
            >
              <WorkspaceIcon name="logout" />
            </Button>
          </div>
        </header>
        <main className="mx-auto max-w-368 p-4 sm:p-6 xl:px-10 xl:py-8">
          <Msg a={action} />
          {googleWarning && pathname !== "/profile" && (
            <div
              role="status"
              className="mb-4 grid gap-2 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950 sm:flex sm:items-center sm:justify-between"
            >
              <p className="m-0">{googleWarning}</p>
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
    </div>
  );
}
