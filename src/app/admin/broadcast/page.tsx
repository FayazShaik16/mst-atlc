import { AdminPageGate } from "@/components/admin/AdminPageGate";
import { BroadcastMailClient } from "@/components/admin/BroadcastMailClient";

export default function AdminBroadcastPage() {
  return (
    <AdminPageGate
      capability="manage_submissions"
      render={() => <BroadcastMailClient />}
    />
  );
}
