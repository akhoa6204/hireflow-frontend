import { useEffect, useState } from "react";
import {
  useLocation,
  matchPath
} from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import {
  useGoogleConnection,
  googleConnectionWarning,
} from "../../hooks/useGoogleConnection";
import { useCurrentUser } from "../../hooks/useCurrentUser";
import { useAction, useData } from "../../hooks/useRequests";
import { menu } from "../../routes/navigation";

const detailPages = [
  {
    path: "/applications",
    fallback: "Hồ sơ ứng viên",
    newLabel: "Hồ sơ ứng viên mới",
    label: (data: any) => data?.candidate?.fullName,
  },
  {
    path: "/jobs",
    fallback: "Chi tiết công việc",
    newLabel: "Vị trí tuyển dụng mới",
    label: (data: any) => data?.title,
  },
  {
    path: "/users",
    fallback: "Chi tiết tài khoản",
    newLabel: "Tài khoản mới",
    label: (data: any) => data?.fullName,
  },
  {
    path: "/groups",
    fallback: "Chi tiết nhóm",
    newLabel: "Nhóm tuyển dụng mới",
    label: (data: any) => data?.name,
  },
  {
    path: "/forms",
    fallback: "Chi tiết biểu mẫu",
    label: (data: any) => data?.title,
  },
];

export function useWorkspaceLayout() {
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
  const newRecordLabel = id === "new" ? detail?.newLabel : undefined;
  const record = useData(
    id && detail ? `${detail.path}/${encodeURIComponent(id)}` : "",
    isDetail && !newRecordLabel,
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
      ? newRecordLabel || detail.label(record.data) || detail.fallback
      : (parentLabel ?? "Chi tiết");

  function closeNavigation() {
    setMobileOpen(false);
  }

  function toggleNavigation() {
    setMobileOpen((open) => !open);
  }

  function toggleCompact() {
    setCompact((value) => !value);
  }

  function logOut() {
    void action.run(logout);
  }

  return {
    user, canConnectGoogle, googleWarning, healthy, pathname, mobileOpen, compact,
    action, allowed, isDetail, parentPath, parentLabel, currentLabel,
    closeNavigation, toggleNavigation, toggleCompact, logOut,
  };
}
