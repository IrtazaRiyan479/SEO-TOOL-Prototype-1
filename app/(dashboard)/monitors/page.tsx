"use client";

import type { Row } from "@/types/row";

import { useEffect, useState } from "react";
import { toast } from "sonner";

import { PageTitle } from "@/components/shared/page-title";
import { DataTable } from "@/components/tables/data-table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { api } from "@/lib/api";

const KINDS = [
  "impression_loss",
  "high_impression_low_ctr",
  "cannibalization",
  "index_gap",
  "affiliate_failure",
  "crawl_errors",
];

export default function MonitorsPage() {
  const [rows, setRows] = useState<Row[]>([]);
  const [name, setName] = useState("");
  const [kind, setKind] = useState(KINDS[0]);
  const load = () => api<{ monitors: Row[] }>("/api/monitors").then((data) => setRows(data.monitors));
  useEffect(() => {
    void load();
  }, []);
  return (
    <div className="space-y-6">
      <PageTitle title="Monitors" description="Saved rules, not chatbots. Create a monitor and it persists." />
      <div className="flex max-w-xl flex-col gap-2 sm:flex-row">
        <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Monitor name" />
        <select className="h-9 rounded-3xl border bg-background px-3 text-sm" value={kind} onChange={(e) => setKind(e.target.value)}>
          {KINDS.map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>
        <Button
          onClick={async () => {
            await api("/api/monitors", { method: "POST", body: JSON.stringify({ name, kind }) });
            toast.success("Monitor saved");
            setName("");
            await load();
          }}
        >
          Create monitor
        </Button>
      </div>
      <DataTable
        rows={rows}
        columns={[
          { id: "name", header: "Name", accessor: (row) => row.name },
          { id: "kind", header: "Rule", accessor: (row) => row.kind },
          { id: "findings", header: "Open findings", accessor: (row) => row.openFindings },
          { id: "last", header: "Last run", accessor: (row) => row.lastRunAt || "Not available" },
        ]}
        emptyTitle="No monitors"
        emptyDescription="Create a rule for impression loss, weak CTR, cannibalization, index gaps, affiliate failures, or crawl errors."
      />
    </div>
  );
}
