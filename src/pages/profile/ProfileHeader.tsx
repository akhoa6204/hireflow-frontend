import { roleLabels } from "../../lib/labels";
import { BrandLogo } from "../../components/branding/BrandLogo";

import type { useProfile } from "./useProfile";

export function ProfileHeader({ model }: { model: ReturnType<typeof useProfile> }) {
  const {
    user,
    initials,
  } = model;

  return (
    <header className="relative isolate overflow-hidden rounded-2xl bg-sidebar px-5 py-6 text-white sm:px-8 sm:py-8">
      <BrandLogo
        symbolOnly
        variant="dark"
        size={260}
        alt=""
        className="pointer-events-none absolute -right-12 -top-26 -z-10 opacity-15"
      />
      <h1 className="m-0 text-2xl font-bold tracking-tight sm:text-3xl">
        Hồ sơ của tôi
      </h1>
      <div className="mt-5 flex min-w-0 items-center gap-4">
        <span
          aria-hidden="true"
          className="grid size-13 shrink-0 place-items-center rounded-full bg-mint text-lg font-bold text-ink"
        >
          {initials}
        </span>
        <div className="min-w-0">
          <p className="m-0 wrap-break-word text-lg font-semibold">
            {user.fullName}
          </p>
          <p className="m-0 mt-1 wrap-break-word text-sm text-slate-300">
            {user.email}
          </p>
        </div>
        <span className="hidden shrink-0 rounded-full border border-white/25 px-3 py-1 text-xs font-semibold sm:inline">
          {roleLabels[user.role]}
        </span>
      </div>
      <span className="mt-3 inline-block rounded-full border border-white/25 px-2.5 py-1 text-xs font-semibold sm:hidden">
        {roleLabels[user.role]}
      </span>
    </header>
  );
}
