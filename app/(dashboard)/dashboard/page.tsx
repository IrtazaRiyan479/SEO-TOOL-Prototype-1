"use client";

import { useEffect, useState } from "react";
import { AlertTriangle, Globe, Send, Wrench } from "lucide-react";

import { PageTitle } from "@/components/shared/page-title";
import { MetricCard } from "@/components/shared/metric-card";
import { EmptyState } from "@/components/shared/empty-state";
import { LoadingCard } from "@/components/shared/loading-card";
import { AreaChart } from "@/components/charts/area-chart";
import { LineChart } from "@/components/charts/line-chart";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { formatDateRange } from "@/lib/format-metric";

interface Overview {
  windowStart: string;
  windowEnd: string;
  source: string | null;
  retrievedAt: string | null;
  sites: number;
  openHighIssues: number;
  pendingApprovals: number;
  indexNowFailures: number;
  clicks: number | null;
  impressions: number | null;
  avgPosition: number | null;
  ctr: number | null;
  series: { date: string; clicks: number | null; impressions: number | null }[];
  siteHealth: { id: string; name: string; lastSyncAt: string | null; pluginOk: boolean }[];
}

export default function DashboardPage() {
  const [data, setData] = useState<Overview | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api<Overview>("/api/overview")
      .then(setData)
      .catch((err: Error) => setError(err.message));
  }, []);

  if (error) {
    return <EmptyState title="Could not load overview" description={error} />;
  }
  if (!data) return <LoadingCard />;

  const windowLabel = formatDateRange(data.windowStart, data.windowEnd);

  return (
    <div className="flex flex-col gap-6">
      <PageTitle
        title="Overview"
        description={`Portfolio health for ${windowLabel}. Missing Bing rows stay Not available.`}
        actions={
          <Button onClick={() => (window.location.href = "/sites")}>Add or open sites</Button>
        }
      />

      {data.sites === 0 ? (
        <EmptyState
          title="No sites yet"
          description="Add a WordPress site, connect Bing Webmaster Tools, then run a sync. The real workspace starts empty."
          actionLabel="Add a site"
          onAction={() => (window.location.href = "/sites")}
        />
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard title="Sites" value={data.sites} icon={Globe} source="workspace" windowStart={data.windowStart} windowEnd={data.windowEnd} />
        <MetricCard title="Open High issues" value={data.openHighIssues} icon={AlertTriangle} source="audit" windowStart={data.windowStart} windowEnd={data.windowEnd} />
        <MetricCard title="Pending approvals" value={data.pendingApprovals} icon={Wrench} source="fixes" windowStart={data.windowStart} windowEnd={data.windowEnd} />
        <MetricCard title="IndexNow failures" value={data.indexNowFailures} icon={Send} source="indexnow" windowStart={data.windowStart} windowEnd={data.windowEnd} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <AreaChart
          title="Clicks and impressions"
          windowLabel={`${data.source ?? "Not available"} · ${windowLabel}`}
          data={data.series}
          xKey="date"
          series={[
            { key: "clicks", color: "var(--chart-1)", label: "Clicks" },
            { key: "impressions", color: "var(--chart-2)", label: "Impressions" },
          ]}
        />
        <LineChart
          title="Average position"
          windowLabel={windowLabel}
          data={
            data.avgPosition === null
              ? []
              : [{ date: data.windowEnd, position: data.avgPosition }]
          }
          xKey="date"
          series={[{ key: "position", color: "var(--chart-3)", label: "Position" }]}
        />
      </div>
    </div>
  );
}
