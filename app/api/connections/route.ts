import { z } from "zod";

import { requireUser, assertLiveWorkspace } from "@/server/auth/session";
import { assertRole } from "@/server/auth/roles";
import { jsonError } from "@/server/http/errors";
import { listConnections, upsertConnection } from "@/server/services/connections";
import { writeAudit } from "@/server/services/audit-log";
import type { ConnectionKind } from "@/generated/prisma/client";

const schema = z.object({
  kind: z.enum(["BING", "GSC", "WORDPRESS", "INDEXNOW", "DATAFORSEO", "MOZ", "AHREFS", "AI"]),
  siteId: z.string().optional(),
  secret: z.string().min(4),
  meta: z.record(z.string(), z.unknown()).optional(),
});

export async function GET() {
  try {
    const user = await requireUser();
    return Response.json({ connections: await listConnections(user.workspaceId) });
  } catch (error) {
    return jsonError(error);
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    assertRole(user.role, "ADMIN");
    assertLiveWorkspace(user);
    const body = schema.parse(await request.json());
    const connection = await upsertConnection({
      workspaceId: user.workspaceId,
      kind: body.kind as ConnectionKind,
      siteId: body.siteId,
      secret: body.secret,
      meta: body.meta,
    });
    await writeAudit({
      workspaceId: user.workspaceId,
      actorId: user.id,
      action: "connect",
      entity: "connection",
      entityId: connection.id,
      after: { kind: body.kind, hint: connection.hint },
    });
    return Response.json({
      connection: {
        id: connection.id,
        kind: connection.kind,
        hint: connection.hint,
        status: connection.status,
      },
    });
  } catch (error) {
    return jsonError(error);
  }
}
