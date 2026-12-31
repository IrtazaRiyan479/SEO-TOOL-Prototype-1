"use client";

import { PageTitle } from "@/components/shared/page-title";
import { DataTable } from "@/components/tables/data-table";

const rows = [
  { id: "OWNER", name: "Owner", note: "Everything, including caps and credentials" },
  { id: "ADMIN", name: "Admin", note: "Same as owner except deleting the workspace" },
  { id: "EDITOR", name: "Editor", note: "Sync, approve, undo, upload. Cannot change caps or roles" },
  { id: "VIEWER", name: "Viewer", note: "Read only. Approve and connect return 403" },
];

export default function RolesPage() {
  return (
    <div className="space-y-6">
      <PageTitle title="Roles" description="Roles are stored on memberships and enforced on mutating routes." />
      <DataTable
        rows={rows}
        columns={[
          { id: "name", header: "Role", accessor: (row) => row.name },
          { id: "note", header: "Access", accessor: (row) => row.note },
        ]}
      />
    </div>
  );
}
