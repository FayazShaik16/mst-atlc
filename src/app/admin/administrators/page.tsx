import { AdminPageGate } from "@/components/admin/AdminPageGate";
import { AdministratorsClient } from "@/components/admin/AdministratorsClient";

export default function AdminAdministratorsPage() {
  return (
    <AdminPageGate
      capability="manage_admins"
      render={() => <AdministratorsClient />}
    />
  );
}
