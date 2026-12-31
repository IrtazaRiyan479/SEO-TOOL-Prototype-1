"use client";

import type { Row } from "@/types/row";

import { useEffect, useState } from "react";

import { PageTitle } from "@/components/shared/page-title";
import { DataTable } from "@/components/tables/data-table";
import { StatusBadge, severityTone } from "@/components/shared/status-badge";
import { LoadingCard } from "@/components/shared/loading-card";
import { api } from "@/lib/api";

export default function AuditsPage() {
  const [issues, setIssues] = useState<Row[] | null>(null);
  useEffect(() => {
    api<{ issues: Row[] }>("/api/issues").then((data) => setIssues(data.issues));
  }, []);
  if (!issues) return <LoadingCard />;
  return (
    <div className="space-y-6">
      <PageTitle title="Audits" description="Findings store the rule, evidence, severity, and status." />
      <DataTable
        rows={issues}
        columns={[
          { id: "title", header: "Finding", accessor: (row) => row.title, sortValue: (row) => row.title },
          {
            id: "severity",
            header: "Severity",
            accessor: (row) => <StatusBadge tone={severityTone(row.severity)} />,
            sortValue: (row) => row.severity,
          },
          { id: "status", header: "Status", accessor: (row) => row.status },
          { id: "page", header: "URL", accessor: (row) => row.pageUrl || "Site" },
        ]}
        emptyTitle="No findings yet"
        emptyDescription="Sync WordPress and Bing, then run an audit from a site page."
      />
    </div>
  );
}
