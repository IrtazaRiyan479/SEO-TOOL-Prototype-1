import { prisma } from "@/server/db/client";
import { requireUser } from "@/server/auth/session";
import { AppError, jsonError } from "@/server/http/errors";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireUser();
    const { id } = await context.params;
    const site = await prisma.site.findFirst({
      where: { id, workspaceId: user.workspaceId },
      include: {
        pages: true,
        pageStats: true,
        queryStats: true,
        issues: true,
        jobs: { orderBy: { createdAt: "desc" }, take: 20 },
      },
    });
    if (!site) throw new AppError("Site not found", 404, "NOT_FOUND");
    return Response.json({ site });
  } catch (error) {
    return jsonError(error);
  }
}
