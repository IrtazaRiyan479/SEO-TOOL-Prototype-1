import { prisma } from "@/server/db/client";
import { requireUser } from "@/server/auth/session";
import { jsonError } from "@/server/http/errors";

export async function GET() {
  try {
    const user = await requireUser();
    const crawl = await prisma.bingCrawlIssue.findMany({
      where: { site: { workspaceId: user.workspaceId } },
    });
    const logs = await prisma.indexNowLog.findMany({
      where: { site: { workspaceId: user.workspaceId } },
      orderBy: { createdAt: "desc" },
    });
    const urlInfos = await prisma.bingUrlInfo.findMany({
      where: { site: { workspaceId: user.workspaceId } },
    });
    const pages = await prisma.wpPage.findMany({
      where: { site: { workspaceId: user.workspaceId } },
    });
    const feeds = await prisma.bingFeed.findMany({
      where: { site: { workspaceId: user.workspaceId } },
    });
    return Response.json({ crawl, logs, urlInfos, pages, feeds });
  } catch (error) {
    return jsonError(error);
  }
}
