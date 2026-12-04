import { useCurrentUser } from "../../hooks/useCurrentUser";
import { useData } from "../../hooks/useRequests";

export function useDashboard() {
  const user = useCurrentUser();
  const admin = user.role === "ADMIN";
  const recruiter = user.role === "RECRUITER";
  const accounts = useData("/reports/accounts?summary=true", admin);
  const recruitment = useData("/reports/recruitment", !admin);
  const interviews = useData("/interviews", !admin);
  const assigned = useData(
    "/jobs?assigned=true&status=OPEN&limit=1&includeTotal=true",
    recruiter,
  );

  return {
    user, admin, recruiter, accounts, recruitment, interviews, assigned,
    primaryPath: admin ? "/users" : "/applications",
    secondaryPath: admin ? "/groups" : "/interviews",
  };
}
