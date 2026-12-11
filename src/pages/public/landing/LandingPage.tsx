import { useScrollTopOnNavigate } from "../PublicSite";
import { GoogleDataSection } from "./GoogleDataSection";
import { LandingCallToAction } from "./LandingCallToAction";
import { LandingChapters } from "./LandingChapters";
import { LandingFooter } from "./LandingFooter";
import { LandingHeader } from "./LandingHeader";
import { LandingHero } from "./LandingHero";
import { RetiredTasks } from "./RetiredTasks";

export function LandingPage() {
  useScrollTopOnNavigate();
  return (
    <div className="flex min-h-dvh flex-col overflow-x-clip bg-white text-ink">
      <LandingHeader />
      <main className="flex flex-1 flex-col">
        <LandingHero />
        <LandingChapters />
        <RetiredTasks />
        <GoogleDataSection />
        <LandingCallToAction />
      </main>
      <LandingFooter />
    </div>
  );
}
