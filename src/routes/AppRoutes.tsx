import { lazy, Suspense } from "react";
import { Progress } from "../components/ui";
import { Route, Routes } from "react-router-dom";
import { Login, PublicForm } from "../pages/auth";
import { WorkspaceLayout } from "../components/layout/WorkspaceLayout";
import { ProtectedRoute } from "./ProtectedRoute";
import { DataDeletionPage, PrivacyPage, TermsPage } from "../pages/public/PublicSite";
import { LandingPage } from "../pages/public/landing";
import { PublicRoute } from "./PublicRoute";

const NotFound = lazy(() => import("../pages/not-found"));
const Dashboard = lazy(() =>
  import("../pages/dashboard").then((module) => ({
    default: module.Dashboard,
  })),
);
const Reports = lazy(() =>
  import("../pages/dashboard").then((module) => ({ default: module.Reports })),
);
const Users = lazy(() =>
  import("../pages/organization").then((module) => ({ default: module.Users })),
);
const Groups = lazy(() =>
  import("../pages/organization").then((module) => ({
    default: module.Groups,
  })),
);
const UserDetail = lazy(() =>
  import("../pages/organization/details").then((module) => ({
    default: module.UserDetail,
  })),
);
const GroupDetail = lazy(() =>
  import("../pages/organization/details").then((module) => ({
    default: module.GroupDetail,
  })),
);
const Jobs = lazy(() =>
  import("../pages/jobs").then((module) => ({ default: module.Jobs })),
);
const JobDetail = lazy(() =>
  import("../pages/jobs").then((module) => ({ default: module.JobDetail })),
);
const Applications = lazy(() =>
  import("../pages/applications").then((module) => ({
    default: module.Applications,
  })),
);
const ApplicationDetail = lazy(() =>
  import("../pages/applications").then((module) => ({
    default: module.ApplicationDetail,
  })),
);
const Inbox = lazy(() =>
  import("../pages/communication").then((module) => ({
    default: module.Inbox,
  })),
);
const Forms = lazy(() =>
  import("../pages/communication").then((module) => ({
    default: module.Forms,
  })),
);
const FormDetail = lazy(() =>
  import("../pages/communication/form-detail").then((module) => ({
    default: module.FormDetail,
  })),
);
const Interviews = lazy(() =>
  import("../pages/interviews").then((module) => ({
    default: module.Interviews,
  })),
);
const Talent = lazy(() =>
  import("../pages/talent").then((module) => ({ default: module.Talent })),
);
const SystemConfig = lazy(() =>
  import("../pages/system-config").then((module) => ({
    default: module.SystemConfigPage,
  })),
);
const Profile = lazy(() =>
  import("../pages/profile").then((module) => ({ default: module.Profile })),
);

export function AppRoutes() {
  return (
    <Suspense fallback={<Progress label="Đang tải trang" />}>
      <Routes>
        <Route element={<PublicRoute />}>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<Login />} />
        </Route>
        <Route element={<PublicRoute allowAuthenticated />}>
          <Route path="/activate" element={<PublicForm />} />
          <Route path="/accept-invite" element={<PublicForm />} />
          <Route path="/feedback" element={<PublicForm feedback />} />
        </Route>
        <Route element={<ProtectedRoute />}>
          <Route element={<WorkspaceLayout />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route element={<ProtectedRoute section="/system-config" />}>
              <Route path="/system-config" element={<SystemConfig />} />
            </Route>
            <Route path="/profile" element={<Profile />} />
            <Route element={<ProtectedRoute section="/users" />}>
              <Route path="/users" element={<Users />} />
              <Route path="/users/new" element={<UserDetail creating />} />
              <Route path="/groups" element={<Groups />} />
              <Route path="/groups/:id" element={<GroupDetail />} />
            </Route>
            <Route element={<ProtectedRoute roles={["ADMIN", "HR_LEAD"]} />}>
              <Route path="/users/:id" element={<UserDetail />} />
            </Route>
            <Route element={<ProtectedRoute section="/team" />}>
              <Route path="/team" element={<Users />} />
            </Route>
            <Route element={<ProtectedRoute section="/jobs" />}>
              <Route path="/jobs" element={<Jobs />} />
              <Route path="/jobs/:id" element={<JobDetail />} />
            </Route>
            <Route element={<ProtectedRoute section="/applications" />}>
              <Route path="/applications" element={<Applications />} />
              <Route path="/applications/:id" element={<ApplicationDetail />} />
              <Route path="/forms" element={<Forms />} />
              <Route path="/forms/:id" element={<FormDetail />} />
            </Route>
            <Route element={<ProtectedRoute section="/interviews" />}>
              <Route path="/interviews" element={<Interviews />} />
            </Route>
            <Route element={<ProtectedRoute roles={["HR_LEAD", "RECRUITER"]} />}>
              <Route path="/inbox" element={<Inbox />} />
              <Route path="/talent-pool" element={<Talent />} />
              <Route path="/reports" element={<Reports />} />
            </Route>
          </Route>
        </Route>
        <Route path="/privacy" element={<PrivacyPage />} />
        <Route path="/terms" element={<TermsPage />} />
        <Route path="/data-deletion" element={<DataDeletionPage />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  );
}
