import { AdminPageGate } from "@/components/admin/AdminPageGate";
import { NetworkClient } from "@/components/admin/NetworkClient";

export default function AdminNetworkPage() {
  return <AdminPageGate capability="manage_network" render={() => <NetworkClient />} />;
}
