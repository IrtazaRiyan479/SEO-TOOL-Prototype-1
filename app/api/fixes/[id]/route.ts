import { z } from "zod";

import { requireUser } from "@/server/auth/session";
import { assertRole } from "@/server/auth/roles";
import { jsonError } from "@/server/http/errors";
import { applyFix, rejectFix, undoFix } from "@/server/services/fixes";

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireUser();
    assertRole(user.role, "EDITOR");
    const { id } = await context.params;
    const body = z.object({ action: z.enum(["approve", "reject", "undo"]) }).parse(await request.json());
    if (body.action === "approve") await applyFix(user.workspaceId, id, user.id);
    if (body.action === "reject") await rejectFix(user.workspaceId, id, user.id);
    if (body.action === "undo") await undoFix(user.workspaceId, id, user.id);
    return Response.json({ ok: true });
  } catch (error) {
    return jsonError(error);
  }
}
