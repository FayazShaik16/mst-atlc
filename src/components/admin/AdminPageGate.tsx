import { ReactNode, Suspense } from "react";
import { redirect } from "next/navigation";
import {
  getCurrentAdmin,
  hasPermission,
  type AdminCapability,
  type AdminSession,
} from "@/lib/auth";
import { AdminShell } from "./AdminShell";

async function GateInner({
  capability,
  render,
}: {
  capability: AdminCapability;
  render: (admin: AdminSession) => ReactNode;
}) {
  const admin = await getCurrentAdmin();
  if (!admin) {
    redirect("/admin/login");
  }
  if (!hasPermission(admin.role, capability)) {
    redirect("/admin");
  }
  return <AdminShell admin={admin}>{render(admin)}</AdminShell>;
}

export function AdminPageGate({
  capability,
  render,
}: {
  capability: AdminCapability;
  render: (admin: AdminSession) => ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F8FAFC] p-8 text-sm text-[#595959]">
          Loading administration module...
        </div>
      }
    >
      <GateInner capability={capability} render={render} />
    </Suspense>
  );
}
