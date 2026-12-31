import Link from "next/link";

export default function AppFooter() {
  return (
    <footer className="flex h-auto flex-col items-center justify-between gap-2 px-6 py-4 text-xs text-muted-foreground sm:flex-row">
      <p>&copy; {new Date().getFullYear()} Orbit Rank. All rights reserved.</p>
      <div className="flex items-center gap-4">
        <Link href="/help" className="hover:text-foreground transition-colors">
          Help
        </Link>
        <Link href="/settings" className="hover:text-foreground transition-colors">
          Settings
        </Link>
      </div>
    </footer>
  );
}
