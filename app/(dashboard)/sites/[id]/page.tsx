"use client";

import type { Row } from "@/types/row";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";

import { PageTitle } from "@/components/shared/page-title";
import { LoadingCard } from "@/components/shared/loading-card";
import { EmptyState } from "@/components/shared/empty-state";
import { DataTable } from "@/components/tables/data-table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { api } from "@/lib/api";
import { formatMetric } from "@/lib/format-metric";

export default function SiteDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [site, setSite] = useState<Row | null>(null);
  const [wpUser, setWpUser] = useState("");
  const [wpPass, setWpPass] = useState("");

  const load = () =>
    api<{ site: Row }>(`/api/sites/${id}`)
      .then((data) => setSite(data.site))
      .catch((error: Error) => toast.error(error.message));

  useEffect(() => {
    void load();
  }, [id]);

  if (!site) return <LoadingCard />;

  return (
    <div className="space-y-6">
      <PageTitle
        title={site.name}
        description={site.url}
        actions={
          <>
            <Button
              onClick={async () => {
                await api("/api/jobs", { method: "POST", body: JSON.stringify({ type: "bing.sync", siteId: id }) });
                toast.success("Bing sync requested");
                await load();
              }}
            >
              Sync Bing
            </Button>
            <Button
              variant="outline"
              onClick={async () => {
                await api("/api/jobs", { method: "POST", body: JSON.stringify({ type: "wp.sync", siteId: id }) });
                toast.success("WordPress sync requested");
                await load();
              }}
            >
              Sync WordPress
            </Button>
            <Button
              variant="outline"
              onClick={async () => {
                await api("/api/jobs", { method: "POST", body: JSON.stringify({ type: "audit.site", siteId: id }) });
                toast.success("Audit requested");
              }}
            >
              Run audit
            </Button>
          </>
        }
      />

      <Tabs defaultValue="overview">
        <TabsList className="flex flex-wrap">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="pages">Pages</TabsTrigger>
          <TabsTrigger value="keywords">Keywords</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
        </TabsList>
        <TabsContent value="overview" className="space-y-3">
          <p className="text-sm text-muted-foreground">
            Plugin: {site.pluginOk ? site.pluginVersion : "plugin required"}
          </p>
          <DataTable
            rows={(site.pageStats ?? []).map((row: Row) => ({ ...row, id: row.id }))}
            columns={[
              { id: "page", header: "Page", accessor: (row: Row) => row.pageUrl, sortValue: (row: Row) => row.pageUrl },
              { id: "clicks", header: "Clicks", accessor: (row: Row) => formatMetric(row.clicks), sortValue: (row: Row) => row.clicks },
              { id: "impressions", header: "Impressions", accessor: (row: Row) => formatMetric(row.impressions), sortValue: (row: Row) => row.impressions },
              { id: "source", header: "Source", accessor: (row: Row) => row.source },
            ]}
            emptyTitle="No Bing page rows"
            emptyDescription="Connect Bing and run a sync. Numbers are stored with source and dates."
          />
        </TabsContent>
        <TabsContent value="pages">
          {(site.pages ?? []).length === 0 ? (
            <EmptyState title="No WordPress pages synced" description="Install rank-orbit-bridge and connect an application password." />
          ) : (
            <DataTable
              rows={site.pages}
              columns={[
                {
                  id: "url",
                  header: "URL",
                  accessor: (row: Row) => <Link href={`/pages/${row.id}`}>{row.url}</Link>,
                },
                { id: "title", header: "Title", accessor: (row: Row) => row.rankMathTitle || row.title || "Not available" },
              ]}
            />
          )}
        </TabsContent>
        <TabsContent value="keywords">
          <DataTable
            rows={site.queryStats ?? []}
            columns={[
              { id: "query", header: "Query", accessor: (row: Row) => row.query, sortValue: (row: Row) => row.query },
              { id: "clicks", header: "Clicks", accessor: (row: Row) => formatMetric(row.clicks), sortValue: (row: Row) => row.clicks },
              { id: "impressions", header: "Impressions", accessor: (row: Row) => formatMetric(row.impressions) },
            ]}
            emptyTitle="No query rows"
            emptyDescription="Bing query stats appear after a successful sync."
          />
        </TabsContent>
        <TabsContent value="settings" className="max-w-lg space-y-3">
          <Input placeholder="WordPress username" value={wpUser} onChange={(e) => setWpUser(e.target.value)} />
          <Input placeholder="Application password" type="password" value={wpPass} onChange={(e) => setWpPass(e.target.value)} />
          <Button
            onClick={async () => {
              await api("/api/connections", {
                method: "POST",
                body: JSON.stringify({
                  kind: "WORDPRESS",
                  siteId: id,
                  secret: JSON.stringify({ username: wpUser, password: wpPass }),
                }),
              });
              toast.success("WordPress credentials stored encrypted");
            }}
          >
            Save WordPress connection
          </Button>
        </TabsContent>
      </Tabs>
    </div>
  );
}
