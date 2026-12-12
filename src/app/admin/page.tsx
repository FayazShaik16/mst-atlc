import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getCurrentAdmin } from "@/lib/auth";
import { AdminShell } from "@/components/admin/AdminShell";
import { DashboardClient } from "@/components/admin/DashboardClient";

async function AdminDashboardGate() {
  const admin = await getCurrentAdmin();
  if (!admin) {
    redirect("/admin/login");
  }
  return (
    <AdminShell admin={admin}>
      <DashboardClient role={admin.role} />
    </AdminShell>
  );
}

export default function AdminDashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F8FAFC] p-8 text-sm text-[#595959]">
          Loading dashboard...
        </div>
      }
    >
      <AdminDashboardGate />
    </Suspense>
  );
}
