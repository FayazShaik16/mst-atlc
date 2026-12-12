import { AdminPageGate } from "@/components/admin/AdminPageGate";
import { RegionsClient } from "@/components/admin/RegionsClient";

export default function AdminRegionsPage() {
  return <AdminPageGate capability="manage_regions" render={() => <RegionsClient />} />;
}
