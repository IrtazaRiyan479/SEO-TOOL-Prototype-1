"use client";

import type { Row } from "@/types/row";

import { useEffect, useState } from "react";
import { toast } from "sonner";

import { PageTitle } from "@/components/shared/page-title";
import { DataTable } from "@/components/tables/data-table";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";

export default function ReportsPage() {
  const [reports, setReports] = useState<Row[]>([]);
  const load = () => api<{ reports: Row[] }>("/api/reports").then((data) => setReports(data.reports));
  useEffect(() => {
    void load();
  }, []);
  return (
    <div className="space-y-6">
      <PageTitle
        title="Reports"
        description="Stored weekly reports. Generate now creates one immediately."
        actions={
          <>
            <Button
              onClick={async () => {
                await api("/api/reports", { method: "POST" });
                toast.success("Report stored");
                await load();
              }}
            >
              Generate now
            </Button>
            <Button variant="outline" onClick={() => (window.location.href = "/api/export")}>
              Download Excel
            </Button>
          </>
        }
      />
      <DataTable
        rows={reports}
        columns={[
          { id: "week", header: "Week start", accessor: (row) => row.weekStart },
          { id: "end", header: "Week end", accessor: (row) => row.weekEnd },
          { id: "created", header: "Created", accessor: (row) => row.createdAt },
        ]}
        emptyTitle="No reports yet"
        emptyDescription="Generate a report after you have approved fixes or synced Bing."
      />
    </div>
  );
}
