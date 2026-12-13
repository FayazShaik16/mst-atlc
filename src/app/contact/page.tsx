import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { SubpageHeader } from "@/components/SubpageHeader";
import { JoinSection } from "@/components/JoinSection";
import { ContactFooterSection } from "@/components/ContactFooterSection";
import { getPublicSiteData } from "@/lib/publicData";

export const metadata: Metadata = {
  title: "Contact APTLC | Andhra Pradesh & Telangana Leadership Council",
  description:
    "Official contact channel for APTLC and MST Leadership Connect – Get Together enquiries: aptlc.connect@gmail.com.",
};

async function DynamicContactContent() {
  await connection();
  const data = await getPublicSiteData();

  return (
    <>
      <SubpageHeader currentPath="/contact" />
      <main id="main-content" className="min-h-[60vh] overflow-x-clip bg-[#FFFFFF]">
        <JoinSection />
      </main>
      <ContactFooterSection
        verifiedEmail={data.verifiedEmail}
        verifiedPhone={data.verifiedPhone}
      />
    </>
  );
}

export default function ContactPage() {
  return (
    <Suspense
      fallback={
        <>
          <SubpageHeader currentPath="/contact" />
          <main id="main-content" className="min-h-[60vh] overflow-x-clip bg-[#FFFFFF]">
            <JoinSection />
          </main>
          <ContactFooterSection />
        </>
      }
    >
      <DynamicContactContent />
    </Suspense>
  );
}
