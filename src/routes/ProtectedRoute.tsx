import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import type { Role } from "../services/types";
import { menu } from "./navigation";

export function ProtectedRoute({ section, roles }: { section?: string | string[]; roles?: Role[] }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading)
    return (
      <main
        className="min-h-dvh grid place-items-center p-4 [background:radial-gradient(ellipse_at_12%_10%,#224d52,transparent_55%),var(--color-sidebar)] text-white"
        role="status"
      >
        Đang khôi phục phiên…
      </main>
    );
  if (!user)
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location.pathname + location.search }}
      />
    );
  const sections = typeof section === "string" ? [section] : section;
  if (roles && !roles.includes(user.role)) return <Navigate to="/dashboard" replace />;
  if (
    sections &&
    !menu.some(
      ([path, , , roles]) =>
        sections.includes(path) && roles.includes(user.role),
    )
  ) {
    return <Navigate to="/dashboard" replace />;
  }
  return <Outlet />;
}
