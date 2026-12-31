"use client";

import type { Row } from "@/types/row";

import { useEffect, useState } from "react";
import { toast } from "sonner";

import { PageTitle } from "@/components/shared/page-title";
import { DataTable } from "@/components/tables/data-table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { api } from "@/lib/api";

export default function OutreachPage() {
  const [rows, setRows] = useState<Row[]>([]);
  const [siteName, setSiteName] = useState("");
  const [pageUrl, setPageUrl] = useState("");
  const [email, setEmail] = useState("");
  const [draft, setDraft] = useState("");

  const load = () => api<{ prospects: Row[] }>("/api/outreach").then((data) => setRows(data.prospects));
  useEffect(() => {
    void load();
  }, []);

  return (
    <div className="space-y-6">
      <PageTitle
        title="Outreach"
        description="Store a public email, the page where it was found, and a draft you edit. There is no Send button."
      />
      <div className="grid max-w-xl gap-3">
        <Input placeholder="Site name" value={siteName} onChange={(e) => setSiteName(e.target.value)} />
        <Input placeholder="Page URL" value={pageUrl} onChange={(e) => setPageUrl(e.target.value)} />
        <Input placeholder="Public email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <Textarea placeholder="Draft" value={draft} onChange={(e) => setDraft(e.target.value)} />
        <div className="flex gap-2">
          <Button
            onClick={async () => {
              await api("/api/outreach", {
                method: "POST",
                body: JSON.stringify({ siteName, pageUrl, email: email || undefined, draft }),
              });
              toast.success("Prospect saved");
              await load();
            }}
          >
            Save draft
          </Button>
          <Button
            variant="outline"
            onClick={async () => {
              await navigator.clipboard.writeText(draft);
              toast.success("Draft copied");
            }}
          >
            Copy draft
          </Button>
        </div>
      </div>
      <DataTable
        rows={rows}
        columns={[
          { id: "site", header: "Site", accessor: (row) => row.siteName },
          { id: "page", header: "Found on", accessor: (row) => row.pageUrl },
          { id: "email", header: "Email", accessor: (row) => row.email || "Not available" },
          { id: "status", header: "Status", accessor: (row) => row.status },
        ]}
        emptyTitle="No prospects"
        emptyDescription="Add a row by hand. Orbit Rank never sends outreach."
      />
    </div>
  );
}
