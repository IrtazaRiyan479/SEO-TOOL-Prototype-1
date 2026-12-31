import { z } from "zod";

import { prisma } from "@/server/db/client";
import { requireUser } from "@/server/auth/session";
import { assertRole } from "@/server/auth/roles";
import { jsonError } from "@/server/http/errors";

export async function GET() {
  try {
    const user = await requireUser();
    const monitors = await prisma.monitor.findMany({ where: { workspaceId: user.workspaceId } });
    return Response.json({ monitors });
  } catch (error) {
    return jsonError(error);
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    assertRole(user.role, "EDITOR");
    const body = z
      .object({ name: z.string().min(2), kind: z.string(), config: z.record(z.string(), z.unknown()).optional() })
      .parse(await request.json());
    const monitor = await prisma.monitor.create({
      data: {
        workspaceId: user.workspaceId,
        name: body.name,
        kind: body.kind,
        config: (body.config ?? {}) as object,
      },
    });
    return Response.json({ monitor });
  } catch (error) {
    return jsonError(error);
  }
}
