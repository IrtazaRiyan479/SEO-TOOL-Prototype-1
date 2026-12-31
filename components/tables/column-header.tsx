"use client";

import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";

import { Button } from "@/components/ui/button";

export function ColumnHeader({
  title,
  sorted,
  onSort,
}: {
  title: string;
  sorted?: "asc" | "desc" | false;
  onSort?: () => void;
}) {
  if (!onSort) {
    return <span className="text-sm font-medium">{title}</span>;
  }
  return (
    <Button variant="ghost" size="sm" className="-ml-2 h-8" onClick={onSort}>
      {title}
      {sorted === "asc" ? (
        <ArrowUp className="size-3.5" />
      ) : sorted === "desc" ? (
        <ArrowDown className="size-3.5" />
      ) : (
        <ArrowUpDown className="size-3.5" />
      )}
    </Button>
  );
}
