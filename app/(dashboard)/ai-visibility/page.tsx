"use client";

import type { Row } from "@/types/row";

import { useEffect, useState } from "react";
import { toast } from "sonner";

import { PageTitle } from "@/components/shared/page-title";
import { EmptyState } from "@/components/shared/empty-state";
import { DataTable } from "@/components/tables/data-table";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";

export default function AiVisibilityPage() {
  const [imports, setImports] = useState<Row[]>([]);
  const [siteId, setSiteId] = useState("");

  useEffect(() => {
    api<{ imports: Row[] }>("/api/ai-visibility").then((data) => setImports(data.imports));
    api<{ sites: { id: string }[] }>("/api/sites").then((data) => setSiteId(data.sites[0]?.id ?? ""));
  }, []);

  return (
    <div className="space-y-6">
      <PageTitle
        title="AI visibility"
        description="Bing AI Performance has no API. Upload the CSV or Excel export. This screen does not scrape Bing."
      />
      <input
        type="file"
        accept=".csv,.xlsx"
        onChange={async (event) => {
          const file = event.target.files?.[0];
          if (!file || !siteId) {
            toast.error("Add a site before uploading.");
            return;
          }
          const form = new FormData();
          form.set("siteId", siteId);
          form.set("file", file);
          const response = await fetch("/api/ai-visibility", { method: "POST", body: form });
          if (!response.ok) {
            toast.error("Upload failed");
            return;
          }
          toast.success("AI Performance file stored");
          const data = await api<{ imports: Row[] }>("/api/ai-visibility");
          setImports(data.imports);
        }}
      />
      {imports.length === 0 ? (
        <EmptyState
          title="No AI Performance file"
          description="There is no API for this report. Upload the export from Bing Webmaster Tools."
        />
      ) : (
        <DataTable
          rows={imports}
          columns={[
            { id: "file", header: "File", accessor: (row) => row.filename },
            { id: "asOf", header: "As of", accessor: (row) => row.asOf },
            { id: "source", header: "Source", accessor: (row) => row.source },
          ]}
        />
      )}
      <Button variant="outline" onClick={() => (window.location.href = "/sites")}>
        Open sites
      </Button>
    </div>
  );
}
