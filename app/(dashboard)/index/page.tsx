"use client";

import type { Row } from "@/types/row";

import { useEffect, useState } from "react";
import { toast } from "sonner";

import { PageTitle } from "@/components/shared/page-title";
import { DataTable } from "@/components/tables/data-table";
import { StatusBadge } from "@/components/shared/status-badge";
import { LoadingCard } from "@/components/shared/loading-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { api } from "@/lib/api";

export default function IndexPage() {
  const [data, setData] = useState<Row | null>(null);
  const [siteId, setSiteId] = useState("");
  const [url, setUrl] = useState("");

  const load = () => api<Row>("/api/index").then(setData);
  useEffect(() => {
    void load();
    api<{ sites: { id: string }[] }>("/api/sites").then((res) => setSiteId(res.sites[0]?.id ?? ""));
  }, []);

  if (!data) return <LoadingCard />;
  return (
    <div className="space-y-6">
      <PageTitle title="Index" description="Crawl issues, index status, and IndexNow accepted or rejected results." />
      <div className="flex flex-col gap-2 sm:flex-row">
        <Input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://example.com/page" />
        <Button
          disabled={!siteId || !url}
          onClick={async () => {
            try {
              await api("/api/indexnow", { method: "POST", body: JSON.stringify({ siteId, url }) });
              toast.success("IndexNow submission stored");
              await load();
            } catch (error) {
              toast.error(error instanceof Error ? error.message : "Submit failed");
            }
          }}
        >
          Submit URL
        </Button>
      </div>
      <DataTable
        rows={(data.logs ?? []).map((row: Row) => ({ ...row, id: row.id }))}
        columns={[
          { id: "url", header: "URL", accessor: (row: Row) => row.url },
          {
            id: "result",
            header: "Result",
            accessor: (row: Row) => (
              <StatusBadge tone={row.result === "ACCEPTED" ? "accepted" : "rejected"} />
            ),
          },
          { id: "status", header: "HTTP", accessor: (row: Row) => row.httpStatus ?? "Not available" },
        ]}
        emptyTitle="No IndexNow submissions"
        emptyDescription="Approved fixes enqueue IndexNow. You can also submit a URL already on the site."
      />
      <DataTable
        rows={(data.crawl ?? []).map((row: Row) => ({ ...row, id: row.id }))}
        columns={[
          { id: "url", header: "Crawl URL", accessor: (row: Row) => row.url },
          { id: "issues", header: "Issue", accessor: (row: Row) => row.issues || "Not available" },
          { id: "code", header: "HTTP", accessor: (row: Row) => row.httpCode ?? "Not available" },
        ]}
        emptyTitle="No crawl issues stored"
        emptyDescription="Bing crawl issues appear after a sync."
      />
    </div>
  );
}
