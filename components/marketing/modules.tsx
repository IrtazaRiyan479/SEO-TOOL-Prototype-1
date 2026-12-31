const modules = [
  { title: "Sites and Bing sync", body: "Add sites, store the Bing key encrypted, and keep query and page rows with source and dates." },
  { title: "Audits and fixes", body: "High, Medium, and Low findings. Approve writes WordPress and Rank Math. Undo restores the snapshot." },
  { title: "Keywords and index", body: "Bing queries first. Long-tail and positions 5 to 20. IndexNow accepted or rejected." },
  { title: "Cost and team", body: "A monthly paid-data cap, roles, and an audit log. Outreach drafts are never sent." },
];

export function Modules() {
  return (
    <section id="modules" className="py-24">
      <div className="container mx-auto grid max-w-6xl gap-6 px-6 md:grid-cols-2">
        {modules.map((item) => (
          <div key={item.title} className="rounded-3xl border p-6">
            <h3 className="text-xl font-semibold">{item.title}</h3>
            <p className="mt-2 text-muted-foreground">{item.body}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
