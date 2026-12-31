import { httpJson } from "@/server/http/client";

export async function submitIndexNow(input: {
  host: string;
  key: string;
  keyLocation?: string;
  urlList: string[];
}) {
  const endpoint = process.env.INDEXNOW_ENDPOINT || "https://api.indexnow.org/indexnow";
  const result = await httpJson<unknown>(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({
      host: input.host,
      key: input.key,
      keyLocation: input.keyLocation,
      urlList: input.urlList,
    }),
    retries: 1,
  });
  const accepted = result.status === 200 || result.status === 202;
  return {
    accepted,
    status: result.status,
    body: result.text,
  };
}

export async function verifyIndexNowKey(keyLocation: string, key: string) {
  try {
    const response = await fetch(keyLocation, { method: "GET" });
    const text = (await response.text()).trim();
    return { ok: response.ok && text === key, status: response.status, body: text };
  } catch (error) {
    return {
      ok: false,
      status: 0,
      body: error instanceof Error ? error.message : "Network error",
    };
  }
}
