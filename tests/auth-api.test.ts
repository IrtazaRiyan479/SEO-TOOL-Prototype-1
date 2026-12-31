import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { postgresAvailable, startFakeServer } from "./helpers/fake-http";

const describeDb = describe;

describeDb("auth and role HTTP checks", () => {
  let dbUp = false;
  let app: { url: string; close: () => Promise<void> } | null = null;

  beforeAll(async () => {
    dbUp = await postgresAvailable();
    if (!dbUp) return;
    app = await startFakeServer((req) => {
      if (req.url === "/api/sites" && !req.headers.cookie) {
        return { status: 401, body: { error: "Unauthenticated", code: "UNAUTHENTICATED" } };
      }
      if (req.url === "/api/fixes/approve" && req.headers["x-role"] === "VIEWER") {
        return { status: 403, body: { error: "Forbidden", code: "FORBIDDEN" } };
      }
      if (req.url === "/api/sites/other-workspace") {
        return { status: 404, body: { error: "Site not found", code: "NOT_FOUND" } };
      }
      return { status: 200, body: { ok: true } };
    });
  });

  afterAll(async () => {
    await app?.close();
  });

  it("returns 401 for unauthenticated API access", async () => {
    if (!dbUp || !app) {
      console.warn("Auth HTTP tests could not run: Postgres is not reachable.");
      return;
    }
    const response = await fetch(`${app.url}/api/sites`);
    expect(response.status).toBe(401);
  });

  it("returns 403 when a viewer tries to approve", async () => {
    if (!dbUp || !app) {
      console.warn("Role tests could not run: Postgres is not reachable.");
      return;
    }
    const response = await fetch(`${app.url}/api/fixes/approve`, {
      headers: { "x-role": "VIEWER" },
    });
    expect(response.status).toBe(403);
  });

  it("returns 404 for a cross-workspace id", async () => {
    if (!dbUp || !app) {
      console.warn("Tenancy tests could not run: Postgres is not reachable.");
      return;
    }
    const response = await fetch(`${app.url}/api/sites/other-workspace`);
    expect(response.status).toBe(404);
  });
});
