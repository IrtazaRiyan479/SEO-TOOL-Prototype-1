"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Globe, LayoutDashboard, Search } from "lucide-react";

import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { api } from "@/lib/api";
import { navigation } from "@/config/navigation";

export function SearchModal({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<{ label: string; href: string }[]>([]);

  useEffect(() => {
    if (!open) return;
    api<{ results: { label: string; href: string }[] }>(`/api/search?q=${encodeURIComponent(query)}`)
      .then((data) => setResults(data.results))
      .catch(() => setResults([]));
  }, [open, query]);

  const go = (href: string) => {
    onOpenChange(false);
    router.push(href);
  };

  return (
    <CommandDialog open={open} onOpenChange={onOpenChange}>
      <Command>
        <CommandInput
          placeholder="Search sites, pages, issues..."
          value={query}
          onValueChange={setQuery}
        />
        <CommandList>
          <CommandEmpty>No stored rows match that search.</CommandEmpty>
          <CommandGroup heading="Pages">
            {navigation.map((item) => (
              <CommandItem key={item.href} onSelect={() => go(item.href)}>
                <LayoutDashboard />
                <span>{item.title}</span>
              </CommandItem>
            ))}
          </CommandGroup>
          <CommandGroup heading="Stored rows">
            {results.map((item) => (
              <CommandItem key={`${item.href}-${item.label}`} onSelect={() => go(item.href)}>
                <Globe />
                <span>{item.label}</span>
              </CommandItem>
            ))}
          </CommandGroup>
          <CommandGroup heading="Actions">
            <CommandItem onSelect={() => go("/sites")}>
              <Search />
              <span>Add site</span>
            </CommandItem>
          </CommandGroup>
        </CommandList>
      </Command>
    </CommandDialog>
  );
}
