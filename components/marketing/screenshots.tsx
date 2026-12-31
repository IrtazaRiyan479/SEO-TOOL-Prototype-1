import { Monitor } from "lucide-react";

const screenshots = [
  {
    title: "Overview",
    description: "Portfolio health for the selected Bing dates. Missing rows stay Not available.",
    image: "/images/screen-2.png",
  },
  {
    title: "Sites",
    description: "Each WordPress site is a card. Sync Bing, then open pages and queries.",
    image: "/images/screen-3.png",
  },
  {
    title: "Fixes",
    description: "Compare the current Rank Math field with the proposal, then approve or undo.",
    image: "/images/screen-4.png",
  },
  {
    title: "IndexNow",
    description: "Changed URLs are submitted and stored as accepted or rejected.",
    image: "/images/screen-5.png",
  },
];

export function Screenshots() {
  return (
    <section id="screenshots" className="bg-muted/70 py-24">
      <div className="container mx-auto max-w-7xl px-6">
        <div className="mx-auto mb-12 max-w-3xl text-center">
          <Monitor className="mx-auto mb-4 size-8 text-primary" />
          <h2 className="text-4xl font-bold">The console, not a mock shop</h2>
        </div>
        <div className="grid gap-6 md:grid-cols-2">
          {screenshots.map((item) => (
            <div key={item.title} className="overflow-hidden rounded-3xl border bg-card">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={item.image} alt={item.title} className="h-56 w-full object-cover" />
              <div className="p-6">
                <h3 className="text-lg font-semibold">{item.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{item.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
