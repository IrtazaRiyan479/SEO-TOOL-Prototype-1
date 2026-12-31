import Link from "next/link";

export function Announcement() {
  return (
    <section className="border-b border-border/40 bg-gradient-to-r from-primary/5 via-background to-primary/5">
      <div className="mx-auto flex h-11 max-w-7xl items-center justify-center px-6 text-sm">
        <Link href="/help" className="text-muted-foreground hover:text-foreground">
          Bing first. Approve, then write. Missing numbers say Not available.
        </Link>
      </div>
    </section>
  );
}
