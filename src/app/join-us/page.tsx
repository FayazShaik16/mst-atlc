import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { JoinUsClient } from "@/components/JoinUsClient";
import { getPublicSiteData } from "@/lib/publicData";
import { GEO_DISTRICTS_SEED } from "@/data/geoDistricts";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;

export const metadata: Metadata = {
  ...(siteUrl ? { alternates: { canonical: "/join-us" } } : {}),
  title: "Join MST-ATLC | MST AP & Telangana Leadership Council",
  description:
    "Express your interest in joining MST-ATLC, a community-led leadership network connecting MST Blockchain community leaders across Andhra Pradesh and Telangana.",
  openGraph: {
    title: "Join MST-ATLC | MST AP & Telangana Leadership Council",
    description:
      "Express your interest in joining MST-ATLC, a community-led leadership network connecting MST Blockchain community leaders across Andhra Pradesh and Telangana.",
    type: "website",
    locale: "en_IN",
    siteName: "MST-ATLC",
  },
};

const FALLBACK_DISTRICTS = GEO_DISTRICTS_SEED.map((d) => ({
  ...d,
  leaderIdentified: false,
  mandalLeadersIdentified: 0,
  approvalStatus: "approved" as const,
  isVisible: true,
}));

async function DynamicJoinUs() {
  await connection();
  const data = await getPublicSiteData();
  return <JoinUsClient districts={data.geoDistricts} eoiEnabled={data.eoiEnabled} />;
}

export default function JoinUsPage() {
  return (
    <Suspense
      fallback={<JoinUsClient districts={FALLBACK_DISTRICTS} eoiEnabled={true} />}
    >
      <DynamicJoinUs />
    </Suspense>
  );
}
