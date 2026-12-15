import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { DirectoryClient } from "@/components/DirectoryClient";
import { getPublicSiteData } from "@/lib/publicData";
import { GEO_DISTRICTS_SEED } from "@/data/geoDistricts";

export const metadata: Metadata = {
  title: "Statewide Leadership Directory | APTLC",
  description:
    "Searchable Andhra Pradesh and Telangana district and mandal directory for the APTLC — AP & Telangana Leadership Council.",
};

const FALLBACK_DISTRICTS = GEO_DISTRICTS_SEED.map((d) => ({
  ...d,
  leaderIdentified: false,
  mandalLeadersIdentified: 0,
  approvalStatus: "approved" as const,
  isVisible: true,
}));

async function DynamicDirectory({
  searchParams,
}: {
  searchParams: Promise<{ district?: string }>;
}) {
  await connection();
  const [data, sp] = await Promise.all([getPublicSiteData(), searchParams]);
  return (
    <DirectoryClient
      districts={data.geoDistricts}
      initialDistrictQuery={sp.district || ""}
    />
  );
}

export default function DirectoryPage({
  searchParams,
}: {
  searchParams: Promise<{ district?: string }>;
}) {
  return (
    <Suspense fallback={<DirectoryClient districts={FALLBACK_DISTRICTS} />}>
      <DynamicDirectory searchParams={searchParams} />
    </Suspense>
  );
}
