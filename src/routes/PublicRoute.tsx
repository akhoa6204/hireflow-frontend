import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

export function PublicRoute({ allowAuthenticated = false }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (allowAuthenticated) return <Outlet />;
  if (loading)
    return (
      <main
        className="min-h-dvh grid place-items-center p-4 [background:radial-gradient(ellipse_at_12%_10%,#224d52,transparent_55%),var(--color-sidebar)] text-white"
        role="status"
      >
        Đang khôi phục phiên…
      </main>
    );
  const from = location.state?.from;
  const destination =
    location.pathname === "/login" &&
    typeof from === "string" &&
    from.startsWith("/") &&
    !from.startsWith("//") &&
    !from.startsWith("/login") &&
    from.split(/[?#]/, 1)[0] !== "/"
      ? from
      : "/dashboard";
  return user ? <Navigate to={destination} replace /> : <Outlet />;
}
