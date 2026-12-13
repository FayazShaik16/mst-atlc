import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { SubpageHeader } from "@/components/SubpageHeader";
import { RetreatSection } from "@/components/RetreatSection";
import { ActivitiesSection } from "@/components/ActivitiesSection";
import { JourneySection } from "@/components/JourneySection";
import { ContactFooterSection } from "@/components/ContactFooterSection";
import { getPublicSiteData } from "@/lib/publicData";

export const metadata: Metadata = {
  title: "MST Leadership Connect – Get Together | APTLC",
  description:
    "Completed event record for MST Leadership Connect – Get Together organised by APTLC at RB Resorts, Chirala, Andhra Pradesh (7–9 December).",
};

async function DynamicRetreatContent() {
  await connection();
  const data = await getPublicSiteData();

  return (
    <>
      <SubpageHeader currentPath="/retreat" />
      <main id="main-content" className="min-h-screen overflow-x-clip bg-[#FFFFFF]">
        <RetreatSection
          confirmed={data.retreatConfirmed}
          pending={data.retreatPending}
          contactEmail={data.verifiedEmail}
        />
        <ActivitiesSection />
        <JourneySection />
      </main>
      <ContactFooterSection
        verifiedEmail={data.verifiedEmail}
        verifiedPhone={data.verifiedPhone}
      />
    </>
  );
}

export default function RetreatPage() {
  return (
    <Suspense
      fallback={
        <>
          <SubpageHeader currentPath="/retreat" />
          <main id="main-content" className="min-h-screen overflow-x-clip bg-[#FFFFFF]">
            <RetreatSection />
            <ActivitiesSection />
            <JourneySection />
          </main>
          <ContactFooterSection />
        </>
      }
    >
      <DynamicRetreatContent />
    </Suspense>
  );
}
