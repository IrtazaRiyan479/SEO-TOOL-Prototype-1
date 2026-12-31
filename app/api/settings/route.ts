import { z } from "zod";

import { prisma } from "@/server/db/client";
import { requireUser } from "@/server/auth/session";
import { assertRole } from "@/server/auth/roles";
import { jsonError } from "@/server/http/errors";

export async function GET() {
  try {
    const user = await requireUser();
    const workspace = await prisma.workspace.findUniqueOrThrow({ where: { id: user.workspaceId } });
    const sessions = await prisma.session.findMany({
      where: { userId: user.id, revokedAt: null },
      orderBy: { lastSeenAt: "desc" },
    });
    return Response.json({ workspace, sessions, user });
  } catch (error) {
    return jsonError(error);
  }
}

export async function PATCH(request: Request) {
  try {
    const user = await requireUser();
    const body = z
      .object({
        name: z.string().optional(),
        monthlyCapUsd: z.number().optional(),
        dateRangePreset: z.string().optional(),
        customStart: z.string().optional(),
        customEnd: z.string().optional(),
      })
      .parse(await request.json());
    if (body.monthlyCapUsd !== undefined) assertRole(user.role, "OWNER");
    const workspace = await prisma.workspace.update({
      where: { id: user.workspaceId },
      data: {
        name: body.name,
        monthlyCapUsd: body.monthlyCapUsd,
        dateRangePreset: body.dateRangePreset,
        customStart: body.customStart ? new Date(body.customStart) : undefined,
        customEnd: body.customEnd ? new Date(body.customEnd) : undefined,
      },
    });
    return Response.json({ workspace });
  } catch (error) {
    return jsonError(error);
  }
}
