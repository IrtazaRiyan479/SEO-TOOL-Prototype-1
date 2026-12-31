"use client";

import type { Row } from "@/types/row";

import { useEffect, useState } from "react";
import { toast } from "sonner";

import { PageTitle } from "@/components/shared/page-title";
import { DataTable } from "@/components/tables/data-table";
import { Button } from "@/components/ui/button";
import { LoadingCard } from "@/components/shared/loading-card";
import { api } from "@/lib/api";

export default function FixesPage() {
  const [fixes, setFixes] = useState<Row[] | null>(null);
  const load = () => api<{ fixes: Row[] }>("/api/fixes").then((data) => setFixes(data.fixes));
  useEffect(() => {
    void load();
  }, []);
  if (!fixes) return <LoadingCard />;
  return (
    <div className="space-y-6">
      <PageTitle title="Fixes" description="A page changes only after Approve. Undo restores the saved snapshot." />
      <DataTable
        rows={fixes}
        columns={[
          { id: "url", header: "URL", accessor: (row) => row.pageUrl },
          { id: "field", header: "Field", accessor: (row) => row.field },
          { id: "old", header: "Current", accessor: (row) => row.oldValue || "Not available" },
          { id: "proposed", header: "Proposed", accessor: (row) => row.proposedValue || "Not available" },
          { id: "status", header: "Status", accessor: (row) => row.status },
          {
            id: "actions",
            header: "Actions",
            accessor: (row) => (
              <div className="flex gap-2">
                <Button
                  size="sm"
                  disabled={row.status !== "PROPOSED"}
                  onClick={async () => {
                    try {
                      await api(`/api/fixes/${row.id}`, { method: "POST", body: JSON.stringify({ action: "approve" }) });
                      toast.success("Fix applied");
                      await load();
                    } catch (error) {
                      toast.error(error instanceof Error ? error.message : "Approve failed");
                    }
                  }}
                >
                  Approve
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={row.status !== "APPLIED"}
                  onClick={async () => {
                    try {
                      await api(`/api/fixes/${row.id}`, { method: "POST", body: JSON.stringify({ action: "undo" }) });
                      toast.success("Snapshot restored");
                      await load();
                    } catch (error) {
                      toast.error(error instanceof Error ? error.message : "Undo failed");
                    }
                  }}
                >
                  Undo
                </Button>
              </div>
            ),
          },
        ]}
        emptyTitle="No proposed fixes"
        emptyDescription="Open a page, compare the current Rank Math field with a proposal, then approve."
      />
    </div>
  );
}
