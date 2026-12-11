import { PublicLayout } from "../shell";
import { GoogleDataSection } from "./GoogleDataSection";
import { LandingCallToAction } from "./LandingCallToAction";
import { LandingChapters } from "./LandingChapters";
import { LandingHero } from "./LandingHero";
import { LandingNav } from "./LandingNav";
import { RetiredTasks } from "./RetiredTasks";

export function LandingPage() {
  return (
    <PublicLayout nav={<LandingNav />}>
      <LandingHero />
      <LandingChapters />
      <RetiredTasks />
      <GoogleDataSection />
      <LandingCallToAction />
    </PublicLayout>
  );
}
