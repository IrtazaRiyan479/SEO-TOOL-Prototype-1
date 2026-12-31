export function Features() {
  const items = [
    ["Bing first", "Query, page, crawl, and index rows come from Bing Webmaster Tools for the selected dates."],
    ["Approve then write", "You see the old field and the proposed field. Nothing is written until Approve."],
    ["Undo and IndexNow", "The snapshot is stored. Undo restores it. Changed URLs are submitted and stored as accepted or rejected."],
    ["No invented metrics", "Every number has a source and a date, or the screen says Not available."],
  ];
  return (
    <section id="features" className="py-24">
      <div className="container mx-auto grid max-w-6xl gap-6 px-6 md:grid-cols-2">
        {items.map(([title, body]) => (
          <div key={title} className="rounded-3xl border p-6">
            <h3 className="text-xl font-semibold">{title}</h3>
            <p className="mt-2 text-muted-foreground">{body}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
