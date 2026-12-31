import { z } from "zod";

import { prisma } from "@/server/db/client";
import { requireUser, assertLiveWorkspace } from "@/server/auth/session";
import { assertRole } from "@/server/auth/roles";
import { jsonError } from "@/server/http/errors";
import { enqueueJob } from "@/server/jobs/run";
import { writeAudit } from "@/server/services/audit-log";

const schema = z.object({
  type: z.string(),
  siteId: z.string().optional(),
  payload: z.record(z.string(), z.unknown()).optional(),
});

export async function GET() {
  try {
    const user = await requireUser();
    const jobs = await prisma.job.findMany({
      where: { workspaceId: user.workspaceId },
      orderBy: { createdAt: "desc" },
      take: 100,
    });
    return Response.json({ jobs });
  } catch (error) {
    return jsonError(error);
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    assertRole(user.role, "EDITOR");
    assertLiveWorkspace(user);
    const body = schema.parse(await request.json());
    const job = await enqueueJob({
      workspaceId: user.workspaceId,
      siteId: body.siteId,
      type: body.type,
      payload: body.payload,
    });
    await writeAudit({
      workspaceId: user.workspaceId,
      actorId: user.id,
      action: "sync.start",
      entity: "job",
      entityId: job.id,
      after: { type: body.type },
    });
    return Response.json({ job });
  } catch (error) {
    return jsonError(error);
  }
}
