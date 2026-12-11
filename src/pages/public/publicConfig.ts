import { useEffect } from "react";
import { useLocation } from "react-router-dom";

export const supportEmail = "khoaanh662004@gmail.com";
export const googlePermissionsUrl = "https://myaccount.google.com/connections";

export const policyLinks = [
  ["/privacy", "Privacy Policy"],
  ["/terms", "Terms of Service"],
  ["/data-deletion", "Yêu cầu xóa dữ liệu"],
] as const;

export function useScrollTopOnNavigate() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (!hash) window.scrollTo(0, 0);
  }, [pathname, hash]);
  return pathname;
}
