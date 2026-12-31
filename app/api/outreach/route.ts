import { z } from "zod";

import { prisma } from "@/server/db/client";
import { requireUser } from "@/server/auth/session";
import { assertRole } from "@/server/auth/roles";
import { jsonError } from "@/server/http/errors";

export async function GET() {
  try {
    const user = await requireUser();
    const prospects = await prisma.outreachProspect.findMany({
      where: { workspaceId: user.workspaceId },
      orderBy: { updatedAt: "desc" },
    });
    return Response.json({ prospects });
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
        siteName: z.string(),
        pageUrl: z.string().url(),
        email: z.string().email().optional(),
        draft: z.string(),
      })
      .parse(await request.json());
    const prospect = await prisma.outreachProspect.create({
      data: { workspaceId: user.workspaceId, ...body },
    });
    return Response.json({ prospect });
  } catch (error) {
    return jsonError(error);
  }
}
