"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";

import { PageTitle } from "@/components/shared/page-title";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { api } from "@/lib/api";

export default function CapsPage() {
  const [cap, setCap] = useState("25");
  useEffect(() => {
    api<{ workspace: { monthlyCapUsd: number } }>("/api/settings").then((data) =>
      setCap(String(data.workspace.monthlyCapUsd))
    );
  }, []);
  return (
    <div className="max-w-md space-y-4">
      <PageTitle title="Caps" description="Owner-only monthly spend cap for paid providers." />
      <Input value={cap} onChange={(e) => setCap(e.target.value)} />
      <Button
        onClick={async () => {
          await api("/api/settings", {
            method: "PATCH",
            body: JSON.stringify({ monthlyCapUsd: Number(cap) }),
          });
          toast.success("Cap saved");
        }}
      >
        Save cap
      </Button>
    </div>
  );
}
