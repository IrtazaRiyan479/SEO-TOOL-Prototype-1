"use client";

import type { Row } from "@/types/row";

import { useEffect, useState } from "react";

import { PageTitle } from "@/components/shared/page-title";
import { DataTable } from "@/components/tables/data-table";
import { api } from "@/lib/api";

export default function CostApiKeysPage() {
  const [rows, setRows] = useState<Row[]>([]);
  useEffect(() => {
    api<{ connections: Row[] }>("/api/connections").then((data) => setRows(data.connections.map((row) => ({ ...row, id: row.id }))));
  }, []);
  return (
    <div className="space-y-6">
      <PageTitle title="API keys" description="Masked hints only. Full secrets are never returned to the browser." />
      <DataTable
        rows={rows}
        columns={[
          { id: "kind", header: "Provider", accessor: (row) => row.kind },
          { id: "hint", header: "Hint", accessor: (row) => row.hint || "Not available" },
          { id: "status", header: "Status", accessor: (row) => row.status },
          { id: "used", header: "Last used", accessor: (row) => row.lastUsedAt || "Not available" },
        ]}
        emptyTitle="No keys stored"
        emptyDescription="Connect Bing or another provider. The UI shows a masked hint after save."
      />
    </div>
  );
}
