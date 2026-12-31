export function aiConfigured() {
  return Boolean(process.env.AI_API_KEY);
}

export async function suggestField(input: { field: string; current: string; rule: string }) {
  if (!aiConfigured()) return null;
  const provider = process.env.AI_PROVIDER || "openai";
  const model = process.env.AI_MODEL || "gpt-4o-mini";
  if (provider !== "openai") {
    return null;
  }
  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.AI_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model,
      messages: [
        {
          role: "system",
          content:
            "You suggest a single SEO field value. Do not rewrite article bodies. Return only the field text.",
        },
        {
          role: "user",
          content: `Field: ${input.field}\nRule: ${input.rule}\nCurrent: ${input.current}`,
        },
      ],
    }),
  });
  if (!response.ok) return null;
  const json = (await response.json()) as { choices?: { message?: { content?: string } }[] };
  return json.choices?.[0]?.message?.content?.trim() || null;
}
