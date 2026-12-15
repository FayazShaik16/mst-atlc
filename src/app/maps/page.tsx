import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { MapsExplorerClient } from "@/components/MapsExplorerClient";
import { getPublicSiteData } from "@/lib/publicData";
import { GEO_DISTRICTS_SEED } from "@/data/geoDistricts";

export const metadata: Metadata = {
  title: "Interactive Satellite Maps | APTLC",
  description:
    "Explore Andhra Pradesh and Telangana districts and mandals on an interactive satellite map for the APTLC — AP & Telangana Leadership Council.",
};

const FALLBACK_DISTRICTS = GEO_DISTRICTS_SEED.map((d) => ({
  ...d,
  leaderIdentified: false,
  mandalLeadersIdentified: 0,
  approvalStatus: "approved" as const,
  isVisible: true,
}));

async function DynamicMaps({
  searchParams,
}: {
  searchParams: Promise<{ district?: string }>;
}) {
  await connection();
  const [data, sp] = await Promise.all([getPublicSiteData(), searchParams]);
  return (
    <MapsExplorerClient
      districts={data.geoDistricts}
      initialDistrictQuery={sp.district || ""}
    />
  );
}

export default function MapsPage({
  searchParams,
}: {
  searchParams: Promise<{ district?: string }>;
}) {
  return (
    <Suspense fallback={<MapsExplorerClient districts={FALLBACK_DISTRICTS} />}>
      <DynamicMaps searchParams={searchParams} />
    </Suspense>
  );
}
