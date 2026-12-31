"use client";

import type { Row } from "@/types/row";

import { useEffect, useState } from "react";

import { PageTitle } from "@/components/shared/page-title";
import { MetricCard } from "@/components/shared/metric-card";
import { DataTable } from "@/components/tables/data-table";
import { EmptyState } from "@/components/shared/empty-state";
import { api } from "@/lib/api";

export default function CostPage() {
  const [data, setData] = useState<Row | null>(null);
  useEffect(() => {
    api<Row>("/api/cost").then(setData);
  }, []);
  if (!data) return null;
  return (
    <div className="space-y-6">
      <PageTitle title="Cost" description="Paid-data spend against the monthly cap. This is not a checkout." />
      {data.hardStop ? (
        <EmptyState title="Spend hard-stop" description="The monthly cap is reached. Paid adapters will refuse new calls." />
      ) : null}
      <div className="grid gap-4 md:grid-cols-3">
        <MetricCard title="Spent this month" value={data.spent} source="ledger" digits={2} />
        <MetricCard title="Monthly cap" value={data.cap} source="workspace" digits={2} />
        <MetricCard title="Remaining" value={Math.max(data.cap - data.spent, 0)} source="ledger" digits={2} />
      </div>
      {!data.stripeConfigured ? (
        <p className="text-sm text-muted-foreground">Billing provider not configured.</p>
      ) : null}
      <DataTable
        rows={data.rows}
        columns={[
          { id: "provider", header: "Provider", accessor: (row: Row) => row.provider },
          { id: "feature", header: "Feature", accessor: (row: Row) => row.feature },
          { id: "amount", header: "USD", accessor: (row: Row) => row.amountUsd },
        ]}
        emptyTitle="No paid calls this month"
        emptyDescription="Bing, WordPress, IndexNow, and Search Console are not charged against the cap."
      />
    </div>
  );
}
