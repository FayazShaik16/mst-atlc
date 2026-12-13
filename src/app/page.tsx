import { Suspense } from "react";
import { connection } from "next/server";
import { Navbar } from "@/components/Navbar";
import { HeroSection } from "@/components/HeroSection";
import { TrustStrip } from "@/components/TrustStrip";
import { VisionSection } from "@/components/VisionSection";
import { MissionSection } from "@/components/MissionSection";
import { AspirationSection } from "@/components/AspirationSection";
import { StatewideDirectorySection } from "@/components/StatewideDirectorySection";
import { AboutSection } from "@/components/AboutSection";
import { LeadershipNetworkSection } from "@/components/LeadershipNetworkSection";
import { RetreatSection } from "@/components/RetreatSection";
import { ActivitiesSection } from "@/components/ActivitiesSection";
import { JourneySection } from "@/components/JourneySection";
import { JoinSection } from "@/components/JoinSection";
import { ContactFooterSection } from "@/components/ContactFooterSection";
import { getPublicSiteData } from "@/lib/publicData";
import { GEO_DISTRICTS_SEED } from "@/data/geoDistricts";

const FALLBACK_DISTRICTS = GEO_DISTRICTS_SEED.map((d) => ({
  ...d,
  leaderIdentified: false,
  mandalLeadersIdentified: 0,
  approvalStatus: "approved" as const,
  isVisible: true,
}));

async function DynamicHomeContent() {
  await connection();
  const data = await getPublicSiteData();
  const sections = data.sectionOverrides;

  return (
    <>
      <Navbar />
      <main id="main-content">
        <HeroSection override={sections.hero} />
        <TrustStrip />
        <VisionSection override={sections.vision} />
        <MissionSection override={sections.mission} />
        <AspirationSection override={sections.aspiration} />
        <StatewideDirectorySection districts={data.geoDistricts} />
        <AboutSection override={sections.about} />
        <LeadershipNetworkSection />
        <RetreatSection
          confirmed={data.retreatConfirmed}
          pending={data.retreatPending}
          contactEmail={data.verifiedEmail}
        />
        <ActivitiesSection />
        <JourneySection />
        <JoinSection />
      </main>
      <ContactFooterSection
        verifiedEmail={data.verifiedEmail}
        verifiedPhone={data.verifiedPhone}
      />
    </>
  );
}

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <>
          <Navbar />
          <main id="main-content">
            <HeroSection />
            <TrustStrip />
            <VisionSection />
            <MissionSection />
            <AspirationSection />
            <StatewideDirectorySection districts={FALLBACK_DISTRICTS} />
            <AboutSection />
            <LeadershipNetworkSection />
            <RetreatSection />
            <ActivitiesSection />
            <JourneySection />
            <JoinSection />
          </main>
          <ContactFooterSection />
        </>
      }
    >
      <DynamicHomeContent />
    </Suspense>
  );
}
