import { AdminPageGate } from "@/components/admin/AdminPageGate";
import { ContentClient } from "@/components/admin/ContentClient";

export default function AdminContentPage() {
  return <AdminPageGate capability="manage_content" render={() => <ContentClient />} />;
}
