import type { ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import { policyLinks } from "../publicConfig";
import { PublicLayout, monoLabel, publicContainer } from "../shell";
import { LegalNav } from "./LegalNav";

const articleTypography = [
  "min-w-0 max-w-3xl text-[1.0625rem] leading-relaxed text-slate-700",
  "[&_a]:break-words [&_a]:font-semibold [&_a]:text-accent [&_a:hover]:text-accent-hover",
  "[&_h2]:mt-12 [&_h2]:mb-3 [&_h2]:border-t [&_h2]:border-ink [&_h2]:pt-5 [&_h2]:text-2xl [&_h2]:leading-tight [&_h2]:font-black [&_h2]:tracking-tight [&_h2]:text-ink",
  "[&_p]:my-4 [&>p:first-child]:mt-0 [&>p:first-child]:text-xl [&>p:first-child]:leading-normal [&>p:first-child]:text-ink",
  "[&_li]:pl-1 [&_strong]:text-ink",
].join(" ");

export function LegalPage({ title, children }: { title: string; children: ReactNode }) {
  const { pathname } = useLocation();
  const index = policyLinks.findIndex(([path]) => path === pathname);
  return (
    <PublicLayout>
      <div className="border-b border-ink">
        <div className={`${publicContainer} pt-10 pb-12 sm:pt-14 sm:pb-16`}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link to="/" className="font-mono text-[0.8125rem] text-ink no-underline hover:text-accent">← Trang chủ</Link>
            {index >= 0 && <p className={monoLabel}>CHÍNH SÁCH · {String(index + 1).padStart(2, "0")} / {String(policyLinks.length).padStart(2, "0")}</p>}
          </div>
          <h1 lang="en" className="m-0 mt-8 max-w-[16ch] text-[clamp(2.75rem,7vw,6rem)] leading-[0.98] font-black tracking-[-0.05em]">
            {title}
          </h1>
        </div>
      </div>
      <div className={`${publicContainer} grid gap-10 py-12 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-20 lg:py-16`}>
        <LegalNav />
        <article lang="en" className={articleTypography}>{children}</article>
      </div>
    </PublicLayout>
  );
}
