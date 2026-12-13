import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { SubpageHeader } from "@/components/SubpageHeader";
import { AspirationSection } from "@/components/AspirationSection";
import { LeadershipNetworkSection } from "@/components/LeadershipNetworkSection";
import { ContactFooterSection } from "@/components/ContactFooterSection";
import { getPublicSiteData } from "@/lib/publicData";

export const metadata: Metadata = {
  title: "Leadership Framework | APTLC",
  description:
    "Explore APTLC's State → District → Mandal → Village leadership framework and interconnected conceptual network across Andhra Pradesh and Telangana.",
};

async function DynamicLeadershipContent() {
  await connection();
  const data = await getPublicSiteData();

  return (
    <>
      <SubpageHeader currentPath="/leadership" />
      <main id="main-content" className="min-h-screen overflow-x-clip bg-[#FFFFFF]">
        <AspirationSection override={data.sectionOverrides.aspiration} />
        <LeadershipNetworkSection />
      </main>
      <ContactFooterSection
        verifiedEmail={data.verifiedEmail}
        verifiedPhone={data.verifiedPhone}
      />
    </>
  );
}

export default function LeadershipPage() {
  return (
    <Suspense
      fallback={
        <>
          <SubpageHeader currentPath="/leadership" />
          <main id="main-content" className="min-h-screen overflow-x-clip bg-[#FFFFFF]">
            <AspirationSection />
            <LeadershipNetworkSection />
          </main>
          <ContactFooterSection />
        </>
      }
    >
      <DynamicLeadershipContent />
    </Suspense>
  );
}
