import { httpJson } from "@/server/http/client";
import { AppError } from "@/server/http/errors";

function authHeader(username: string, password: string) {
  return `Basic ${Buffer.from(`${username}:${password}`).toString("base64")}`;
}

function wpBase(siteUrl: string) {
  return (process.env.WORDPRESS_HTTP_BASE || siteUrl).replace(/\/$/, "");
}

export async function wpGet<T>(siteUrl: string, path: string, username: string, password: string) {
  const result = await httpJson<T>(`${wpBase(siteUrl)}${path}`, {
    headers: { Authorization: authHeader(username, password) },
  });
  if (result.status >= 400) {
    throw new AppError(`WordPress request failed (${result.status})`, 502, "WP_ERROR");
  }
  return result.body;
}

export async function pluginVersion(siteUrl: string, username: string, password: string) {
  try {
    const body = await wpGet<{ version?: string }>(
      siteUrl,
      "/wp-json/rank-orbit/v1/version",
      username,
      password
    );
    return body?.version ?? null;
  } catch {
    return null;
  }
}

export async function pluginPages(siteUrl: string, username: string, password: string) {
  return wpGet<{ pages: unknown[] }>(
    siteUrl,
    "/wp-json/rank-orbit/v1/pages",
    username,
    password
  );
}

export async function pluginWrite(
  siteUrl: string,
  username: string,
  password: string,
  payload: Record<string, unknown>
) {
  const result = await httpJson<{ ok: boolean; page: unknown }>(
    `${wpBase(siteUrl)}/wp-json/rank-orbit/v1/pages`,
    {
      method: "POST",
      headers: {
        Authorization: authHeader(username, password),
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    }
  );
  if (result.status >= 400) {
    throw new AppError(`Plugin write failed (${result.status})`, 502, "WP_WRITE");
  }
  return result.body;
}
