"use client";

import { useEffect, useState } from "react";

import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/shared/status-badge";

export function SampleBanner() {
  const [sample, setSample] = useState(false);

  useEffect(() => {
    let active = true;
    api<{ workspace?: { isSample?: boolean } }>("/api/settings")
      .then((data) => {
        if (active) setSample(Boolean(data.workspace?.isSample));
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  if (!sample) return null;
  return (
    <div className="flex items-center justify-between gap-3 border-b bg-orange-500/10 px-6 py-2 text-sm">
      <div className="flex items-center gap-2">
        <StatusBadge tone="sample" />
        <span>This workspace is sample data. Live connections cannot be attached.</span>
      </div>
      <div className="flex gap-2">
        <Button
          size="sm"
          variant="outline"
          onClick={async () => {
            await api("/api/sample", { method: "DELETE" });
            window.location.href = "/dashboard";
          }}
        >
          Leave sample
        </Button>
      </div>
    </div>
  );
}
