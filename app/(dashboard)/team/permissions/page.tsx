"use client";

import type { Row } from "@/types/row";

import { useEffect, useState } from "react";

import { PageTitle } from "@/components/shared/page-title";
import { DataTable } from "@/components/tables/data-table";
import { api } from "@/lib/api";

export default function PermissionsPage() {
  const [rows, setRows] = useState<Row[]>([]);
  useEffect(() => {
    api<{ permissions: Row[] }>("/api/team").then((data) =>
      setRows(data.permissions.map((row) => ({ ...row, id: row.id })))
    );
  }, []);
  return (
    <div className="space-y-6">
      <PageTitle title="Permissions" description="Matrix rows load from the workspace permission table." />
      <DataTable
        rows={rows}
        columns={[
          { id: "role", header: "Role", accessor: (row) => row.role },
          { id: "permission", header: "Permission", accessor: (row) => row.permission },
          { id: "allowed", header: "Allowed", accessor: (row) => (row.allowed ? "Yes" : "No") },
        ]}
        emptyTitle="No permission rows"
        emptyDescription="Run npm run setup to seed the default matrix."
      />
    </div>
  );
}
