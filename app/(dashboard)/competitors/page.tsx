"use client";

import type { Row } from "@/types/row";

import { useEffect, useState } from "react";

import { PageTitle } from "@/components/shared/page-title";
import { EmptyState } from "@/components/shared/empty-state";
import { DataTable } from "@/components/tables/data-table";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";

export default function CompetitorsPage() {
  const [data, setData] = useState<Row | null>(null);
  useEffect(() => {
    api<Row>("/api/competitors").then(setData);
  }, []);
  const configured = data && Object.values(data.providers).some((value) => value === "configured");
  return (
    <div className="space-y-6">
      <PageTitle
        title="Competitors"
        description="Paid provider only. No key means Not available. This page does not invent DR, DA, or volume."
      />
      {!configured ? (
        <EmptyState
          title="Paid provider not configured"
          description="Connect DataForSEO, Moz, or Ahrefs in Settings. Until then every competitor cell is Not available."
          actionLabel="Open integrations"
          onAction={() => (window.location.href = "/settings/integrations")}
        />
      ) : (
        <DataTable
          rows={data.rows}
          columns={[
            { id: "provider", header: "Provider", accessor: (row: Row) => row.provider },
            { id: "kind", header: "Kind", accessor: (row: Row) => row.kind },
            { id: "retrieved", header: "Retrieved", accessor: (row: Row) => row.retrievedAt },
          ]}
        />
      )}
      <div className="flex gap-2">
        <StatusBadge tone={data?.providers?.dataforseo === "configured" ? "connected" : "disconnected"} label="DataForSEO" />
        <StatusBadge tone={data?.providers?.moz === "configured" ? "connected" : "disconnected"} label="Moz" />
        <StatusBadge tone={data?.providers?.ahrefs === "configured" ? "connected" : "disconnected"} label="Ahrefs" />
      </div>
      <Button variant="outline" onClick={() => (window.location.href = "/settings/integrations")}>
        Connect a provider
      </Button>
    </div>
  );
}
