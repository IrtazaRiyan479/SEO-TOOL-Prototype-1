import { prisma } from "@/server/db/client";
import { requireUser } from "@/server/auth/session";
import { AppError, jsonError } from "@/server/http/errors";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireUser();
    const { id } = await context.params;
    const page = await prisma.wpPage.findFirst({
      where: { id, site: { workspaceId: user.workspaceId } },
      include: { site: true },
    });
    if (!page) throw new AppError("Page not found", 404, "NOT_FOUND");
    const stats = await prisma.bingPageStat.findMany({
      where: { siteId: page.siteId, pageUrl: page.url },
    });
    const issues = await prisma.issue.findMany({
      where: { siteId: page.siteId, pageUrl: page.url },
    });
    const fixes = await prisma.fix.findMany({
      where: { siteId: page.siteId, pageUrl: page.url },
    });
    return Response.json({ page, stats, issues, fixes });
  } catch (error) {
    return jsonError(error);
  }
}

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireUser();
    const { id } = await context.params;
    const body = (await request.json()) as { locked?: boolean };
    const page = await prisma.wpPage.findFirst({
      where: { id, site: { workspaceId: user.workspaceId } },
    });
    if (!page) throw new AppError("Page not found", 404, "NOT_FOUND");
    const updated = await prisma.wpPage.update({
      where: { id },
      data: { locked: Boolean(body.locked) },
    });
    return Response.json({ page: updated });
  } catch (error) {
    return jsonError(error);
  }
}
