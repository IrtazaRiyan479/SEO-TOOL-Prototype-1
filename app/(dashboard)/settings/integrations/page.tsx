"use client";

import type { Row } from "@/types/row";

import { useEffect, useState } from "react";
import { toast } from "sonner";

import { PageTitle } from "@/components/shared/page-title";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { StatusBadge } from "@/components/shared/status-badge";
import { api } from "@/lib/api";

const KINDS = ["BING", "INDEXNOW", "DATAFORSEO", "MOZ", "AHREFS", "AI"] as const;

export default function IntegrationsPage() {
  const [connections, setConnections] = useState<Row[]>([]);
  const [secrets, setSecrets] = useState<Record<string, string>>({});

  const load = () => api<{ connections: Row[] }>("/api/connections").then((data) => setConnections(data.connections));
  useEffect(() => {
    void load();
  }, []);

  return (
    <div className="space-y-6">
      <PageTitle title="Integrations" description="Connect, disconnect is a new save. Secrets stay encrypted." />
      <div className="space-y-2 rounded-xl border p-4">
        <div className="flex items-center justify-between">
          <p className="font-medium">Google Search Console</p>
          <StatusBadge
            tone={connections.find((row) => row.kind === "GSC")?.status === "connected" ? "connected" : "disconnected"}
          />
        </div>
        <p className="text-xs text-muted-foreground">
          Optional. The Bing workflow works without Google. Connect only when Google OAuth is configured.
        </p>
        <Button
          variant="outline"
          onClick={() => {
            window.location.href = "/api/integrations/gsc/start";
          }}
        >
          Connect Google
        </Button>
      </div>
      {KINDS.map((kind) => {
        const current = connections.find((row) => row.kind === kind);
        return (
          <div key={kind} className="space-y-2 rounded-xl border p-4">
            <div className="flex items-center justify-between">
              <p className="font-medium">{kind}</p>
              <StatusBadge tone={current?.status === "connected" ? "connected" : "disconnected"} />
            </div>
            <p className="text-xs text-muted-foreground">Hint: {current?.hint || "Not available"}</p>
            <Input
              type="password"
              placeholder="Paste secret"
              value={secrets[kind] ?? ""}
              onChange={(e) => setSecrets((currentSecrets) => ({ ...currentSecrets, [kind]: e.target.value }))}
            />
            <Button
              onClick={async () => {
                await api("/api/connections", {
                  method: "POST",
                  body: JSON.stringify({ kind, secret: secrets[kind] }),
                });
                toast.success(`${kind} saved`);
                await load();
              }}
            >
              Save {kind}
            </Button>
          </div>
        );
      })}
    </div>
  );
}
