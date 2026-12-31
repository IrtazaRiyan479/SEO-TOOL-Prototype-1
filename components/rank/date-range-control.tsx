"use client";

import { parseAsString, useQueryState } from "nuqs";

import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";

const PRESETS = [
  { id: "7", label: "7 days" },
  { id: "28", label: "28 days" },
  { id: "90", label: "90 days" },
];

export function DateRangeControl() {
  const [range, setRange] = useQueryState("range", parseAsString.withDefault("28"));

  return (
    <div className="hidden items-center gap-1 md:flex">
      {PRESETS.map((preset) => (
        <Button
          key={preset.id}
          size="sm"
          variant={range === preset.id ? "default" : "outline"}
          onClick={async () => {
            await setRange(preset.id);
            await api("/api/settings", {
              method: "PATCH",
              body: JSON.stringify({ dateRangePreset: preset.id }),
            }).catch(() => undefined);
          }}
        >
          {preset.label}
        </Button>
      ))}
    </div>
  );
}
