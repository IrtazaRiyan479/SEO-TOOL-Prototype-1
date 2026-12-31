"use client";

import { useEffect, useState } from "react";
import { Building2 } from "lucide-react";

import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";

export function WorkspaceSwitcher() {
  const [name, setName] = useState("Workspace");
  const [sample, setSample] = useState(false);

  useEffect(() => {
    let active = true;
    api<{ workspace?: { name: string; isSample?: boolean } }>("/api/settings")
      .then((data) => {
        if (!active) return;
        setName(data.workspace?.name ?? "Workspace");
        setSample(Boolean(data.workspace?.isSample));
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="flex items-center gap-2 text-sm font-medium">
      <span className="flex h-6 w-6 items-center justify-center rounded-md bg-primary/10 text-xs text-primary">
        <Building2 className="size-3.5" />
      </span>
      <span className="hidden truncate sm:inline">{name}</span>
      <Button
        size="sm"
        variant="outline"
        onClick={async () => {
          if (sample) {
            await api("/api/sample", { method: "DELETE" });
          } else {
            await api("/api/sample", { method: "POST" });
          }
          window.location.href = "/dashboard";
        }}
      >
        {sample ? "Live workspace" : "SAMPLE"}
      </Button>
    </div>
  );
}
