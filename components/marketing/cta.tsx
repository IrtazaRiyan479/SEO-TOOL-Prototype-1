import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { Button } from "@/components/ui/button";

export function CTA() {
  return (
    <section className="py-24">
      <div className="mx-auto max-w-7xl px-6">
        <div className="rounded-3xl border bg-gradient-to-br from-primary/10 via-background to-primary/5 px-8 py-16 text-center">
          <h2 className="text-4xl font-bold tracking-tight">A page changes only after you approve it</h2>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground">
            Orbit Rank saves the old version, writes WordPress and Rank Math, and can undo. Changed URLs go to IndexNow.
          </p>
          <div className="mt-10 flex justify-center">
            <Button size="lg" asChild>
              <Link href="/sign-in">
                Open the console
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
