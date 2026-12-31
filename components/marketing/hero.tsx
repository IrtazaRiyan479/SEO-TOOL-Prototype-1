import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export function Hero() {
  return (
    <section id="hero" className="relative overflow-hidden">
      <div className="container mx-auto max-w-7xl px-6 pt-24 pb-16">
        <div className="mx-auto max-w-4xl text-center">
          <Badge variant="secondary" className="rounded-full px-5 py-1.5 text-sm">
            <Sparkles className="mr-2 h-4 w-4" />
            Bing-first SEO operations
          </Badge>
          <h1 className="mt-8 text-5xl font-extrabold tracking-tight md:text-6xl">
            Orbit Rank
            <span className="mt-2 block bg-gradient-to-r from-primary via-blue-500 to-violet-500 bg-clip-text text-transparent">
              Approve, then write
            </span>
          </h1>
          <p className="mx-auto mt-8 max-w-3xl text-lg leading-8 text-muted-foreground">
            One console for WordPress sites that already use Rank Math. Real Bing data, field-level fixes,
            undo, and IndexNow. Missing numbers say Not available.
          </p>
          <div className="mt-12 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Button size="lg" className="h-12 px-8" asChild>
              <Link href="/sign-in">
                Sign in
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link href="/help">Read the workflow</Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
