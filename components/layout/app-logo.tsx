"use client";

import Link from "next/link";
import { Sparkles } from "lucide-react";

export default function AppLogo() {
  return (
    <Link
      href="/dashboard"
      className="flex items-center gap-3 px-2 group-data-[collapsible=icon]:justify-center"
    >
      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
        <Sparkles className="h-5 w-5" />
      </div>
      <span className="text-xl font-semibold group-data-[collapsible=icon]:hidden">Orbit Rank</span>
    </Link>
  );
}
