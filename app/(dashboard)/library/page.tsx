"use client";

import type { Row } from "@/types/row";

import { useEffect, useState } from "react";
import { toast } from "sonner";

import { PageTitle } from "@/components/shared/page-title";
import { DataTable } from "@/components/tables/data-table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { api } from "@/lib/api";

export default function LibraryPage() {
  const [items, setItems] = useState<Row[]>([]);
  const [name, setName] = useState("");
  const load = () => api<{ items: Row[] }>("/api/library").then((data) => setItems(data.items));
  useEffect(() => {
    void load();
  }, []);
  return (
    <div className="space-y-6">
      <PageTitle title="Library" description="Saved keyword sets and export presets." />
      <div className="flex max-w-lg gap-2">
        <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Keyword set name" />
        <Button
          onClick={async () => {
            await api("/api/library", {
              method: "POST",
              body: JSON.stringify({ kind: "keyword-set", name, payload: { queries: [] } }),
            });
            toast.success("Saved");
            setName("");
            await load();
          }}
        >
          Save set
        </Button>
      </div>
      <DataTable
        rows={items}
        columns={[
          { id: "name", header: "Name", accessor: (row) => row.name },
          { id: "kind", header: "Kind", accessor: (row) => row.kind },
        ]}
        emptyTitle="Library is empty"
        emptyDescription="Save a keyword set after you have Bing query rows."
      />
    </div>
  );
}
