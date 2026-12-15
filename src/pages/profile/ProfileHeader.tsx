import { Chip, Eyebrow } from "../../components/erp";
import { roleLabels } from "../../lib/labels";

import type { useProfile } from "./useProfile";

export function ProfileHeader({ model }: { model: ReturnType<typeof useProfile> }) {
  const { user, initials } = model;

  return (
    <header className="grid gap-4">
      <div>
        <Eyebrow>Tài khoản · Cá nhân</Eyebrow>
        <h1 className="m-0 mt-1 text-2xl font-bold tracking-tight text-ink sm:text-3xl">Hồ sơ cá nhân</h1>
      </div>
      <div className="flex min-w-0 flex-wrap items-center gap-4 border-y border-accent py-4">
        <span aria-hidden="true" className="grid size-12 shrink-0 place-items-center bg-accent font-mono text-base font-bold text-white">
          {initials}
        </span>
        <div className="min-w-0 flex-1">
          <p className="m-0 wrap-break-word text-lg font-semibold text-ink">{user.fullName}</p>
          <p className="m-0 mt-0.5 wrap-break-word text-sm text-muted">{user.email}</p>
        </div>
        <Chip tone="blue">{roleLabels[user.role]}</Chip>
      </div>
    </header>
  );
}
