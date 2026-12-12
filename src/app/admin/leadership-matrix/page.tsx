import { AdminPageGate } from "@/components/admin/AdminPageGate";
import { LeadershipMatrixClient } from "@/components/admin/LeadershipMatrixClient";

export default function AdminLeadershipMatrixPage() {
  return (
    <AdminPageGate
      capability="manage_regions"
      render={() => <LeadershipMatrixClient />}
    />
  );
}
