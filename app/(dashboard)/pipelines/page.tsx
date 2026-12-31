"use client";

import type { Row } from "@/types/row";

import { useEffect, useState } from "react";
import { toast } from "sonner";

import { PageTitle } from "@/components/shared/page-title";
import { DataTable } from "@/components/tables/data-table";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/shared/status-badge";
import { api } from "@/lib/api";

const PIPELINES = [
  { type: "bing.sync", label: "Sync Bing" },
  { type: "wp.sync", label: "Sync WordPress" },
  { type: "audit.site", label: "Audit site" },
  { type: "report.weekly", label: "Weekly report" },
];

export default function PipelinesPage() {
  const [jobs, setJobs] = useState<Row[]>([]);
  const [siteId, setSiteId] = useState("");
  const load = () => api<{ jobs: Row[] }>("/api/jobs").then((data) => setJobs(data.jobs));
  useEffect(() => {
    void load();
    api<{ sites: { id: string }[] }>("/api/sites").then((data) => setSiteId(data.sites[0]?.id ?? ""));
  }, []);
  return (
    <div className="space-y-6">
      <PageTitle title="Pipelines" description="Each card starts a real job. Failed jobs keep the provider error." />
      <div className="flex flex-wrap gap-2">
        {PIPELINES.map((pipeline) => (
          <Button
            key={pipeline.type}
            variant="outline"
            onClick={async () => {
              try {
                await api("/api/jobs", {
                  method: "POST",
                  body: JSON.stringify({ type: pipeline.type, siteId: siteId || undefined }),
                });
                toast.success(`${pipeline.label} finished or queued`);
                await load();
              } catch (error) {
                toast.error(error instanceof Error ? error.message : "Job failed");
              }
            }}
          >
            {pipeline.label}
          </Button>
        ))}
      </div>
      <DataTable
        rows={jobs}
        columns={[
          { id: "type", header: "Job", accessor: (row) => row.type },
          {
            id: "status",
            header: "Status",
            accessor: (row) => (
              <StatusBadge
                tone={row.status === "SUCCEEDED" ? "accepted" : row.status === "FAILED" ? "rejected" : "pending"}
                label={row.status}
              />
            ),
          },
          { id: "error", header: "Error", accessor: (row) => row.error || "—" },
        ]}
        emptyTitle="No jobs yet"
        emptyDescription="Run a pipeline. The job row stays visible after it finishes or fails."
      />
    </div>
  );
}
