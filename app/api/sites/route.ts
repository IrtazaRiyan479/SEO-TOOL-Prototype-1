import { z } from "zod";

import { prisma } from "@/server/db/client";
import { requireUser } from "@/server/auth/session";
import { assertRole } from "@/server/auth/roles";
import { jsonError } from "@/server/http/errors";
import { writeAudit } from "@/server/services/audit-log";

const schema = z.object({
  name: z.string().min(2),
  url: z.string().url(),
  bingSiteUrl: z.string().optional(),
});

export async function GET() {
  try {
    const user = await requireUser();
    const sites = await prisma.site.findMany({
      where: { workspaceId: user.workspaceId },
      orderBy: { createdAt: "desc" },
    });
    return Response.json({ sites });
  } catch (error) {
    return jsonError(error);
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    assertRole(user.role, "EDITOR");
    const body = schema.parse(await request.json());
    const site = await prisma.site.create({
      data: {
        workspaceId: user.workspaceId,
        name: body.name,
        url: body.url.replace(/\/$/, ""),
        bingSiteUrl: body.bingSiteUrl || body.url,
      },
    });
    await writeAudit({
      workspaceId: user.workspaceId,
      actorId: user.id,
      action: "site.create",
      entity: "site",
      entityId: site.id,
      after: { url: site.url },
    });
    return Response.json({ site });
  } catch (error) {
    return jsonError(error);
  }
}
