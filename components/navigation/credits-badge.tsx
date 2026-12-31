"use client";

import { useEffect, useState } from "react";
import { Zap } from "lucide-react";

import { Progress } from "@/components/ui/progress";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { api } from "@/lib/api";
import { formatMetric } from "@/lib/format-metric";

export function CreditsBadge() {
  const [spent, setSpent] = useState<number | null>(null);
  const [cap, setCap] = useState<number | null>(null);

  useEffect(() => {
    api<{ spent: number; cap: number }>("/api/cost")
      .then((data) => {
        setSpent(data.spent);
        setCap(data.cap);
      })
      .catch(() => undefined);
  }, []);

  const percentage = spent !== null && cap ? Math.min((spent / cap) * 100, 100) : 0;
  const isLow = percentage >= 80;

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button className="hidden items-center gap-2 rounded-full border border-input bg-background px-3 py-1.5 text-xs font-medium hover:bg-accent/50 sm:flex">
          <Zap className={`size-3.5 ${isLow ? "text-destructive" : "text-primary"}`} />
          <span className="text-muted-foreground">
            {formatMetric(spent, { digits: 2 })} / {formatMetric(cap, { digits: 0 })}
          </span>
        </button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-72 rounded-xl p-4">
        <div className="mb-1 flex items-center justify-between">
          <span className="text-sm font-medium">Monthly paid-data spend</span>
        </div>
        <Progress value={percentage} className="mb-2 h-2" />
        <p className="text-xs text-muted-foreground">
          Bing, WordPress, IndexNow, and Search Console are not charged against this cap.
        </p>
      </PopoverContent>
    </Popover>
  );
}
