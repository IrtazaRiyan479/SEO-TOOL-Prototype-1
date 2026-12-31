import { z } from "zod";

import { prisma } from "@/server/db/client";
import { requireUser } from "@/server/auth/session";
import { assertRole } from "@/server/auth/roles";
import { jsonError } from "@/server/http/errors";
import { proposeFix } from "@/server/services/fixes";

export async function GET() {
  try {
    const user = await requireUser();
    const fixes = await prisma.fix.findMany({
      where: { workspaceId: user.workspaceId },
      orderBy: { createdAt: "desc" },
    });
    return Response.json({ fixes });
  } catch (error) {
    return jsonError(error);
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    assertRole(user.role, "EDITOR");
    const body = z
      .object({
        siteId: z.string(),
        pageUrl: z.string(),
        field: z.string(),
        proposedValue: z.string(),
      })
      .parse(await request.json());
    const fix = await proposeFix({ ...body, workspaceId: user.workspaceId, actorId: user.id });
    return Response.json({ fix });
  } catch (error) {
    return jsonError(error);
  }
}
