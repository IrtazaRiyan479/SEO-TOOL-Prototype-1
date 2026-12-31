import { z } from "zod";

import { prisma } from "@/server/db/client";
import { requireUser, setActiveWorkspace } from "@/server/auth/session";
import { AppError, jsonError } from "@/server/http/errors";

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    const body = z.object({ workspaceId: z.string() }).parse(await request.json());
    const membership = await prisma.membership.findUnique({
      where: { workspaceId_userId: { workspaceId: body.workspaceId, userId: user.id } },
    });
    if (!membership) throw new AppError("Workspace not found", 404, "NOT_FOUND");
    await setActiveWorkspace(body.workspaceId);
    return Response.json({ ok: true, workspaceId: body.workspaceId });
  } catch (error) {
    return jsonError(error);
  }
}
