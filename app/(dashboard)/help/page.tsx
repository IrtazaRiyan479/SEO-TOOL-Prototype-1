"use client";

import { useMemo, useState } from "react";

import { PageTitle } from "@/components/shared/page-title";
import { SearchInput } from "@/components/shared/search-input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const ARTICLES = [
  { title: "Connect Bing", body: "Open Bing Webmaster Tools, generate an API key under Settings → API Access, then paste it on Sites or Integrations." },
  { title: "Connect WordPress", body: "Install wordpress-plugin/rank-orbit-bridge, create an application password, and save it on the site Settings tab." },
  { title: "Read an issue", body: "Audits store the rule, evidence, severity, and status. High, Medium, and Low use the same badge everywhere." },
  { title: "Approve a fix", body: "Open Fixes, compare the current field with the proposal, then Approve. The old value is saved first." },
  { title: "Undo a fix", body: "Undo writes the snapshot back and verifies the read-back. A locked page cannot be approved." },
  { title: "Upload AI Performance", body: "Bing has no API for that report. Upload the CSV or Excel export on AI visibility." },
  { title: "Not available", body: "If a source did not return a figure, the cell says Not available. Zero is shown only when the source returned 0." },
  { title: "Export Excel", body: "Use Export in the header or Keywords. The workbook includes source and as_of columns." },
];

export default function HelpPage() {
  const [search, setSearch] = useState("");
  const articles = useMemo(
    () =>
      ARTICLES.filter(
        (article) =>
          article.title.toLowerCase().includes(search.toLowerCase()) ||
          article.body.toLowerCase().includes(search.toLowerCase())
      ),
    [search]
  );
  return (
    <div className="space-y-6">
      <PageTitle title="Help" description="In-app guide for the Bing workflow." />
      <SearchInput value={search} onChange={setSearch} placeholder="Search articles" />
      <div className="grid gap-4 md:grid-cols-2">
        {articles.map((article) => (
          <Card key={article.title}>
            <CardHeader>
              <CardTitle>{article.title}</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">{article.body}</CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
