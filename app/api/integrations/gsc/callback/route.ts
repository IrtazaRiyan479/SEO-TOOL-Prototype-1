import { requireUser, assertLiveWorkspace } from "@/server/auth/session";
import { gscConfigured } from "@/server/adapters/gsc/client";
import { upsertConnection } from "@/server/services/connections";
import { writeAudit } from "@/server/services/audit-log";
import { AppError, jsonError } from "@/server/http/errors";
import { httpJson } from "@/server/http/client";

export async function GET(request: Request) {
  try {
    const user = await requireUser();
    assertLiveWorkspace(user);
    if (!gscConfigured()) {
      throw new AppError("Google Search Console is not configured", 400, "GSC_NOT_CONFIGURED");
    }
    const url = new URL(request.url);
    const code = url.searchParams.get("code");
    const state = url.searchParams.get("state");
    if (!code) throw new AppError("Missing Google OAuth code", 400, "GSC_CODE_MISSING");
    if (state && state !== user.workspaceId) {
      throw new AppError("OAuth state does not match this workspace", 403, "GSC_STATE");
    }

    const redirect =
      process.env.GOOGLE_REDIRECT_URI || `${process.env.APP_URL}/api/integrations/gsc/callback`;
    const token = await httpJson<{
      access_token?: string;
      refresh_token?: string;
      error?: string;
    }>("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: process.env.GOOGLE_CLIENT_ID || "",
        client_secret: process.env.GOOGLE_CLIENT_SECRET || "",
        redirect_uri: redirect,
        grant_type: "authorization_code",
      }).toString(),
    });

    if (token.status >= 400 || !token.body?.refresh_token) {
      throw new AppError(token.body?.error || "Google token exchange failed", 502, "GSC_TOKEN");
    }

    const connection = await upsertConnection({
      workspaceId: user.workspaceId,
      kind: "GSC",
      secret: token.body.refresh_token,
      meta: { tokenType: "refresh" },
    });
    await writeAudit({
      workspaceId: user.workspaceId,
      actorId: user.id,
      action: "connect",
      entity: "connection",
      entityId: connection.id,
      after: { kind: "GSC" },
    });

    return Response.redirect(new URL("/settings/integrations", process.env.APP_URL || "http://localhost:3000"));
  } catch (error) {
    return jsonError(error);
  }
}
