import type { ReactNode } from "react";
import { useScrollTopOnNavigate } from "../publicConfig";
import { PublicFooter } from "./PublicFooter";
import { PublicHeader } from "./PublicHeader";

interface PublicLayoutProps {
  children: ReactNode;
  /** Optional navigation shown in the header between the logo and the login link. */
  nav?: ReactNode;
}

export function PublicLayout({ children, nav }: PublicLayoutProps) {
  useScrollTopOnNavigate();
  return (
    <div className="flex min-h-dvh flex-col overflow-x-clip bg-white text-ink">
      <PublicHeader nav={nav} />
      <main className="flex flex-1 flex-col">{children}</main>
      <PublicFooter />
    </div>
  );
}
