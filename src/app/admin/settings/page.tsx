import { AdminPageGate } from "@/components/admin/AdminPageGate";
import { SettingsClient } from "@/components/admin/SettingsClient";

export default function AdminSettingsPage() {
  return <AdminPageGate capability="manage_settings" render={() => <SettingsClient />} />;
}
