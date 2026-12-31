"use client";

import { EmptyState } from "@/components/shared/empty-state";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function ChartShell({
  title,
  windowLabel,
  empty,
  children,
}: {
  title: string;
  windowLabel?: string;
  empty: boolean;
  children: React.ReactNode;
}) {
  return (
    <Card className="rounded-xl">
      <CardHeader>
        <CardTitle className="text-base">{title}</CardTitle>
        {windowLabel ? (
          <p className="text-xs text-muted-foreground">{windowLabel}</p>
        ) : null}
      </CardHeader>
      <CardContent>
        {empty ? (
          <EmptyState
            title="No series for this window"
            description="Sync Bing for the selected dates. Missing values are not drawn as zero."
            className="py-10"
          />
        ) : (
          children
        )}
      </CardContent>
    </Card>
  );
}
