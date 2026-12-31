"use client";

import type { Row } from "@/types/row";

import { use, useEffect, useState } from "react";
import { toast } from "sonner";

import { PageTitle } from "@/components/shared/page-title";
import { LoadingCard } from "@/components/shared/loading-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { api } from "@/lib/api";
import { formatMetric } from "@/lib/format-metric";

export default function PageDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [data, setData] = useState<Row | null>(null);
  const [proposed, setProposed] = useState("");

  const load = () => api<Row>(`/api/pages/${id}`).then(setData);
  useEffect(() => {
    void load();
  }, [id]);

  if (!data) return <LoadingCard />;
  const page = data.page;
  const stat = data.stats[0];

  return (
    <div className="space-y-6">
      <PageTitle title={page.rankMathTitle || page.title || page.url} description={page.url} />
      <div className="flex items-center gap-2">
        <Switch
          checked={page.locked}
          onCheckedChange={async (locked) => {
            await api(`/api/pages/${id}`, { method: "PATCH", body: JSON.stringify({ locked }) });
            await load();
          }}
        />
        <span className="text-sm">Lock this page</span>
      </div>
      <p className="text-sm">
        Clicks {formatMetric(stat?.clicks)} · Impressions {formatMetric(stat?.impressions)} · Source{" "}
        {stat?.source ?? "Not available"}
      </p>
      <div className="grid gap-3 md:grid-cols-2">
        <div className="rounded-xl border p-4">
          <p className="text-xs text-muted-foreground">Current Rank Math title</p>
          <p>{page.rankMathTitle || "Not available"}</p>
        </div>
        <div className="rounded-xl border p-4">
          <p className="text-xs text-muted-foreground">Proposed title</p>
          <Input value={proposed} onChange={(e) => setProposed(e.target.value)} />
        </div>
      </div>
      <Button
        disabled={page.locked || !proposed}
        onClick={async () => {
          await api("/api/fixes", {
            method: "POST",
            body: JSON.stringify({
              siteId: page.siteId,
              pageUrl: page.url,
              field: "title",
              proposedValue: proposed,
            }),
          });
          toast.success("Proposal saved. Approve it on Fixes.");
        }}
      >
        Propose title fix
      </Button>
    </div>
  );
}
