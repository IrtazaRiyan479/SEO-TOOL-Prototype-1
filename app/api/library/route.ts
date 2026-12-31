import { z } from "zod";

import { prisma } from "@/server/db/client";
import { requireUser } from "@/server/auth/session";
import { assertRole } from "@/server/auth/roles";
import { jsonError } from "@/server/http/errors";

export async function GET() {
  try {
    const user = await requireUser();
    const items = await prisma.libraryItem.findMany({ where: { workspaceId: user.workspaceId } });
    return Response.json({ items });
  } catch (error) {
    return jsonError(error);
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    assertRole(user.role, "EDITOR");
    const body = z
      .object({ kind: z.string(), name: z.string(), payload: z.record(z.string(), z.unknown()) })
      .parse(await request.json());
    const item = await prisma.libraryItem.create({
      data: { workspaceId: user.workspaceId, kind: body.kind, name: body.name, payload: body.payload as object },
    });
    return Response.json({ item });
  } catch (error) {
    return jsonError(error);
  }
}
