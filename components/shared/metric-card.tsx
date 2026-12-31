import type { LucideIcon } from "lucide-react";

import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { formatMetric, formatSourceLine } from "@/lib/format-metric";
import { cn } from "@/lib/utils";

export function MetricCard({
  title,
  value,
  icon: Icon,
  source,
  windowStart,
  windowEnd,
  retrievedAt,
  digits,
  suffix,
  className,
}: {
  title: string;
  value: number | null;
  icon?: LucideIcon;
  source?: string | null;
  windowStart?: string | null;
  windowEnd?: string | null;
  retrievedAt?: string | null;
  digits?: number;
  suffix?: string;
  className?: string;
}) {
  return (
    <Card className={cn("rounded-xl", className)}>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <span className="text-sm font-medium text-muted-foreground">{title}</span>
        {Icon ? (
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Icon className="size-4" />
          </span>
        ) : null}
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-semibold">{formatMetric(value, { digits, suffix })}</div>
        <p className="mt-2 text-xs text-muted-foreground">
          {formatSourceLine({ source, windowStart, windowEnd, retrievedAt })}
        </p>
      </CardContent>
    </Card>
  );
}
