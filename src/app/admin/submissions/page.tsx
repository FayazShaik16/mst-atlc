import { AdminPageGate } from "@/components/admin/AdminPageGate";
import { SubmissionsClient } from "@/components/admin/SubmissionsClient";

export default function AdminSubmissionsPage() {
  return (
    <AdminPageGate
      capability="manage_submissions"
      render={(admin) => <SubmissionsClient role={admin.role} />}
    />
  );
}
