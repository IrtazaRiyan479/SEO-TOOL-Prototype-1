"use client";

import { useRouter } from "next/navigation";
import { ChevronDown, Download, Globe, RefreshCw } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { api } from "@/lib/api";

export function NewButton() {
  const router = useRouter();

  return (
    <div className="hidden items-center sm:flex">
      <Button onClick={() => router.push("/sites")} className="rounded-r-none gap-1.5 pr-3">
        <Globe className="size-4" />
        Add site
      </Button>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button className="rounded-l-none border-l border-primary-foreground/20 px-2">
            <ChevronDown className="size-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-52 rounded-xl p-1.5">
          <DropdownMenuItem className="gap-2" onClick={() => router.push("/sites")}>
            <Globe className="size-4" />
            Add site
          </DropdownMenuItem>
          <DropdownMenuItem
            className="gap-2"
            onClick={async () => {
              try {
                const sites = await api<{ sites: { id: string }[] }>("/api/sites");
                if (!sites.sites[0]) {
                  toast.error("Add a site before running a sync.");
                  return;
                }
                await api("/api/jobs", {
                  method: "POST",
                  body: JSON.stringify({ type: "bing.sync", siteId: sites.sites[0].id }),
                });
                toast.success("Bing sync finished or queued. Check Pipelines for the job row.");
              } catch (error) {
                toast.error(error instanceof Error ? error.message : "Sync failed");
              }
            }}
          >
            <RefreshCw className="size-4" />
            Run sync
          </DropdownMenuItem>
          <DropdownMenuItem
            className="gap-2"
            onClick={() => {
              window.location.href = "/api/export";
            }}
          >
            <Download className="size-4" />
            Export Excel
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
