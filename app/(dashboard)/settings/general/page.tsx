"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";

import { PageTitle } from "@/components/shared/page-title";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { api } from "@/lib/api";

export default function GeneralSettingsPage() {
  const [name, setName] = useState("");
  useEffect(() => {
    api<{ workspace: { name: string } }>("/api/settings").then((data) => setName(data.workspace.name));
  }, []);
  return (
    <div className="space-y-4">
      <PageTitle title="General" description="Workspace name and operator defaults." />
      <Input value={name} onChange={(e) => setName(e.target.value)} />
      <Button
        onClick={async () => {
          await api("/api/settings", { method: "PATCH", body: JSON.stringify({ name }) });
          toast.success("Saved");
        }}
      >
        Save
      </Button>
      <Button
        variant="outline"
        onClick={async () => {
          await api("/api/sample", { method: "POST" });
          toast.success("Switched to the SAMPLE workspace.");
          window.location.href = "/dashboard";
        }}
      >
        Load sample portfolio
      </Button>
    </div>
  );
}
