import { Link } from "react-router-dom";
import { BrandLogo } from "../../components/branding/BrandLogo";
import { WorkspaceIcon } from "../../components/layout/WorkspaceIcon";

import { AccountDashboard, RecruitmentDashboard } from "./DashboardPanels";
import { useDashboard } from "./useDashboard";

export function Dashboard() {
  const model = useDashboard();
  const { user, admin, primaryPath, secondaryPath, accounts } = model;
  return (
    <>
      <section className="relative isolate overflow-hidden rounded-2xl bg-sidebar p-5 text-white sm:p-8">
        <BrandLogo
          symbolOnly
          variant="dark"
          size={355}
          alt=""
          className="pointer-events-none absolute -right-24 -top-36 -z-10 opacity-15 sm:-right-12"
        />
        <h1 className="m-0 text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
          Xin chào, {user.fullName}
        </h1>
        <p className="mb-5 mt-2 text-sm text-slate-300 sm:text-base">
          {admin
            ? "Quản lý tài khoản và nhóm tuyển dụng."
            : "Theo dõi hồ sơ, chỉ tiêu và lịch phỏng vấn của bạn."}
        </p>
        <div className="flex flex-wrap gap-2">
          <Link
            to={primaryPath}
            className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-mint px-3 text-sm font-bold text-ink no-underline hover:bg-accent-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mint"
          >
            <WorkspaceIcon name={primaryPath} />
            {admin ? "Quản lý tài khoản" : "Xem ứng viên"}
          </Link>
          <Link
            to={secondaryPath}
            className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-white/30 px-3 text-sm font-semibold text-white no-underline hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mint"
          >
            <WorkspaceIcon name={secondaryPath} />
            {admin ? "Quản lý nhóm" : "Lịch phỏng vấn"}
          </Link>
        </div>
      </section>
      {admin ? <AccountDashboard accounts={accounts} /> : <RecruitmentDashboard model={model} />}
    </>
  );
}
