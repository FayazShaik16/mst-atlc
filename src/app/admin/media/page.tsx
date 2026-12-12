import { AdminPageGate } from "@/components/admin/AdminPageGate";
import { MediaClient } from "@/components/admin/MediaClient";

export default function AdminMediaPage() {
  return <AdminPageGate capability="manage_media" render={() => <MediaClient />} />;
}
