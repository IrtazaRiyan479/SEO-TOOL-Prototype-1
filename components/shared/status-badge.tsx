import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export type StatusTone =
  | "high"
  | "medium"
  | "low"
  | "accepted"
  | "rejected"
  | "connected"
  | "disconnected"
  | "locked"
  | "unavailable"
  | "estimate"
  | "sample"
  | "open"
  | "fixed"
  | "pending";

const toneClass: Record<StatusTone, string> = {
  high: "bg-destructive/10 text-destructive",
  medium: "bg-amber-500/10 text-amber-700 dark:text-amber-400",
  low: "bg-sky-500/10 text-sky-700 dark:text-sky-400",
  accepted: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
  rejected: "bg-destructive/10 text-destructive",
  connected: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
  disconnected: "bg-muted text-muted-foreground",
  locked: "bg-violet-500/10 text-violet-700 dark:text-violet-400",
  unavailable: "bg-muted text-muted-foreground",
  estimate: "bg-amber-500/10 text-amber-700 dark:text-amber-400",
  sample: "bg-orange-500/10 text-orange-700 dark:text-orange-400",
  open: "bg-primary/10 text-primary",
  fixed: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
  pending: "bg-muted text-muted-foreground",
};

const labels: Record<StatusTone, string> = {
  high: "High",
  medium: "Medium",
  low: "Low",
  accepted: "Accepted",
  rejected: "Rejected",
  connected: "Connected",
  disconnected: "Disconnected",
  locked: "Locked",
  unavailable: "Not available",
  estimate: "Estimate",
  sample: "SAMPLE",
  open: "Open",
  fixed: "Fixed",
  pending: "Pending",
};

export function StatusBadge({
  tone,
  label,
  className,
}: {
  tone: StatusTone;
  label?: string;
  className?: string;
}) {
  return (
    <Badge variant="secondary" className={cn(toneClass[tone], className)}>
      {label ?? labels[tone]}
    </Badge>
  );
}

export function severityTone(severity: string): StatusTone {
  const value = severity.toLowerCase();
  if (value === "high") return "high";
  if (value === "medium") return "medium";
  if (value === "low") return "low";
  return "pending";
}
