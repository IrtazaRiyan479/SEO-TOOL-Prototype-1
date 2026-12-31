"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { PageTitle } from "@/components/shared/page-title";
import { EmptyState } from "@/components/shared/empty-state";
import { LoadingCard } from "@/components/shared/loading-card";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { StatusBadge } from "@/components/shared/status-badge";
import { api } from "@/lib/api";

interface Site {
  id: string;
  name: string;
  url: string;
  pluginOk: boolean;
  lastSyncAt: string | null;
}

export default function SitesPage() {
  const router = useRouter();
  const [sites, setSites] = useState<Site[] | null>(null);
  const [name, setName] = useState("");
  const [url, setUrl] = useState("");
  const [bingKey, setBingKey] = useState("");

  const load = () =>
    api<{ sites: Site[] }>("/api/sites")
      .then((data) => setSites(data.sites))
      .catch((error: Error) => toast.error(error.message));

  useEffect(() => {
    void load();
  }, []);

  if (!sites) return <LoadingCard />;

  return (
    <div className="space-y-6">
      <PageTitle
        title="Sites"
        description="Each card is one WordPress site. The real workspace starts empty."
        actions={
          <Dialog>
            <DialogTrigger asChild>
              <Button>Add site</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add a site</DialogTitle>
              </DialogHeader>
              <div className="space-y-3">
                <div>
                  <Label>Name</Label>
                  <Input value={name} onChange={(event) => setName(event.target.value)} />
                </div>
                <div>
                  <Label>URL</Label>
                  <Input value={url} onChange={(event) => setUrl(event.target.value)} placeholder="https://example.com" />
                </div>
                <div>
                  <Label>Bing API key</Label>
                  <Input value={bingKey} onChange={(event) => setBingKey(event.target.value)} type="password" />
                </div>
                <Button
                  onClick={async () => {
                    try {
                      const created = await api<{ site: Site }>("/api/sites", {
                        method: "POST",
                        body: JSON.stringify({ name, url }),
                      });
                      if (bingKey) {
                        await api("/api/connections", {
                          method: "POST",
                          body: JSON.stringify({ kind: "BING", secret: bingKey, siteId: created.site.id }),
                        });
                      }
                      toast.success("Site saved");
                      setName("");
                      setUrl("");
                      setBingKey("");
                      await load();
                    } catch (error) {
                      toast.error(error instanceof Error ? error.message : "Could not save site");
                    }
                  }}
                >
                  Save site
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        }
      />

      {sites.length === 0 ? (
        <EmptyState
          title="No sites connected"
          description="Add a site, paste the Bing Webmaster API key, then run a sync to store real rows."
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {sites.map((site) => (
            <Card key={site.id} className="cursor-pointer" onClick={() => router.push(`/sites/${site.id}`)}>
              <CardHeader>
                <CardTitle>{site.name}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                <p className="truncate text-muted-foreground">{site.url}</p>
                <StatusBadge tone={site.pluginOk ? "connected" : "disconnected"} label={site.pluginOk ? "Plugin ready" : "Plugin required"} />
                <p className="text-xs text-muted-foreground">
                  Last sync: {site.lastSyncAt ?? "Not available"}
                </p>
                <Button
                  size="sm"
                  onClick={async (event) => {
                    event.stopPropagation();
                    try {
                      await api("/api/jobs", {
                        method: "POST",
                        body: JSON.stringify({ type: "bing.sync", siteId: site.id }),
                      });
                      toast.success("Bing sync finished or queued");
                      await load();
                    } catch (error) {
                      toast.error(error instanceof Error ? error.message : "Sync failed");
                    }
                  }}
                >
                  Sync Bing
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
