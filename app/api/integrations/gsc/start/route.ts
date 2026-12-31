import { requireUser, assertLiveWorkspace } from "@/server/auth/session";
import { gscAuthUrl, gscConfigured } from "@/server/adapters/gsc/client";
import { AppError, jsonError } from "@/server/http/errors";

export async function GET() {
  try {
    const user = await requireUser();
    assertLiveWorkspace(user);
    if (!gscConfigured()) {
      throw new AppError("Google Search Console is not configured", 400, "GSC_NOT_CONFIGURED");
    }
    return Response.redirect(gscAuthUrl(user.workspaceId));
  } catch (error) {
    return jsonError(error);
  }
}
