import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { menu } from "./navigation";

export function ProtectedRoute({ section }: { section?: string | string[] }) {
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
