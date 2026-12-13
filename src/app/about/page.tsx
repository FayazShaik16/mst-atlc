import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { SubpageHeader } from "@/components/SubpageHeader";
import { VisionSection } from "@/components/VisionSection";
import { MissionSection } from "@/components/MissionSection";
import { AspirationSection } from "@/components/AspirationSection";
import { AboutSection } from "@/components/AboutSection";
import { ContactFooterSection } from "@/components/ContactFooterSection";
import { getPublicSiteData } from "@/lib/publicData";

export const metadata: Metadata = {
  title: "About APTLC | Andhra Pradesh & Telangana Leadership Council",
  description:
    "Learn about APTLC's vision, seven mission objectives, long-term aspirations, and structured State to Village leadership framework across Andhra Pradesh and Telangana.",
};

async function DynamicAboutContent() {
  await connection();
  const data = await getPublicSiteData();
  const sections = data.sectionOverrides;

  return (
    <>
      <SubpageHeader currentPath="/about" />
      <main id="main-content" className="min-h-screen overflow-x-clip bg-[#FFFFFF]">
        <AboutSection override={sections.about} />
        <VisionSection override={sections.vision} />
        <MissionSection override={sections.mission} />
        <AspirationSection override={sections.aspiration} />
      </main>
      <ContactFooterSection
        verifiedEmail={data.verifiedEmail}
        verifiedPhone={data.verifiedPhone}
      />
    </>
  );
}

export default function AboutPage() {
  return (
    <Suspense
      fallback={
        <>
          <SubpageHeader currentPath="/about" />
          <main id="main-content" className="min-h-screen overflow-x-clip bg-[#FFFFFF]">
            <AboutSection />
            <VisionSection />
            <MissionSection />
            <AspirationSection />
          </main>
          <ContactFooterSection />
        </>
      }
    >
      <DynamicAboutContent />
    </Suspense>
  );
}
