import { prisma } from "@/server/db/client";
import { requireUser } from "@/server/auth/session";
import { jsonError } from "@/server/http/errors";

export async function DELETE(_request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireUser();
    const { id } = await context.params;
    await prisma.session.updateMany({
      where: { id, userId: user.id },
      data: { revokedAt: new Date() },
    });
    return Response.json({ ok: true });
  } catch (error) {
    return jsonError(error);
  }
}
