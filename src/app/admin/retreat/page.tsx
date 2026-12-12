import { AdminPageGate } from "@/components/admin/AdminPageGate";
import { RetreatClient } from "@/components/admin/RetreatClient";

export default function AdminRetreatPage() {
  return <AdminPageGate capability="manage_retreat" render={() => <RetreatClient />} />;
}
