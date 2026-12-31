"use client";

import type { Row } from "@/types/row";

import { useEffect, useState } from "react";

import { PageTitle } from "@/components/shared/page-title";
import { DataTable } from "@/components/tables/data-table";
import { Button } from "@/components/ui/button";
import { LoadingCard } from "@/components/shared/loading-card";
import { StatusBadge } from "@/components/shared/status-badge";
import { api } from "@/lib/api";
import { formatMetric } from "@/lib/format-metric";

export default function KeywordsPage() {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [quickWins, setQuickWins] = useState(false);
  const [longTail, setLongTail] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams();
    if (quickWins) params.set("quickWins", "1");
    if (longTail) params.set("longTail", "1");
    api<{ rows: Row[] }>(`/api/keywords?${params.toString()}`).then((data) => setRows(data.rows));
  }, [quickWins, longTail]);

  if (!rows) return <LoadingCard />;
  return (
    <div className="space-y-6">
      <PageTitle
        title="Keywords"
        description="Bing Webmaster query rows first. Volume and difficulty stay Not available until a paid provider is called."
        actions={
          <>
            <Button variant={longTail ? "default" : "outline"} onClick={() => setLongTail((v) => !v)}>
              Long-tail
            </Button>
            <Button variant={quickWins ? "default" : "outline"} onClick={() => setQuickWins((v) => !v)}>
              Positions 5-20
            </Button>
            <Button variant="outline" onClick={() => (window.location.href = "/api/export")}>
              Export Excel
            </Button>
          </>
        }
      />
      <DataTable
        rows={rows}
        columns={[
          { id: "query", header: "Query", accessor: (row) => row.query, sortValue: (row) => row.query },
          { id: "site", header: "Site", accessor: (row) => row.site },
          { id: "clicks", header: "Clicks", accessor: (row) => formatMetric(row.clicks), sortValue: (row) => row.clicks },
          { id: "impressions", header: "Impressions", accessor: (row) => formatMetric(row.impressions), sortValue: (row) => row.impressions },
          { id: "position", header: "Position", accessor: (row) => formatMetric(row.position, { digits: 1 }), sortValue: (row) => row.position },
          { id: "ctr", header: "CTR", accessor: (row) => formatMetric(row.ctr, { digits: 3 }) },
          { id: "volume", header: "Volume", accessor: () => "Not available" },
          {
            id: "difficulty",
            header: "Difficulty",
            accessor: (row) => (row.difficulty ? <StatusBadge tone="estimate" /> : "Not available"),
          },
          { id: "source", header: "Source", accessor: (row) => `${row.source} · ${row.windowStart.slice(0, 10)} to ${row.windowEnd.slice(0, 10)}` },
        ]}
        emptyTitle="No Bing query rows"
        emptyDescription="Connect Bing and sync a site. This table does not invent search volume."
      />
    </div>
  );
}
