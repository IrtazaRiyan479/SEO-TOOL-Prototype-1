import { describe, expect, it } from "vitest";

import { GET as getSites } from "../app/api/sites/route";
import { POST as postFix } from "../app/api/fixes/[id]/route";
import { GET as getSite } from "../app/api/sites/[id]/route";
import { assertRole } from "../server/auth/roles";

describe("real auth handlers", () => {
  it("returns 401 when no session cookie is present", async () => {
    const response = await getSites();
    expect(response.status).toBe(401);
    const body = (await response.json()) as { code?: string };
    expect(body.code).toBe("UNAUTHENTICATED");
  });

  it("returns 401 when approve is called without a session", async () => {
    const response = await postFix(
      new Request("http://localhost/api/fixes/missing", {
        method: "POST",
        body: JSON.stringify({ action: "approve" }),
      }),
      { params: Promise.resolve({ id: "missing" }) }
    );
    expect(response.status).toBe(401);
  });

  it("returns 401 for a site id lookup without a session", async () => {
    const response = await getSite(new Request("http://localhost/api/sites/other"), {
      params: Promise.resolve({ id: "other-workspace-site" }),
    });
    expect(response.status).toBe(401);
  });

  it("rejects a viewer approve attempt with 403", () => {
    try {
      assertRole("VIEWER", "EDITOR");
      throw new Error("expected 403");
    } catch (error) {
      expect((error as { status: number; code: string }).status).toBe(403);
      expect((error as { code: string }).code).toBe("FORBIDDEN");
    }
  });
});
