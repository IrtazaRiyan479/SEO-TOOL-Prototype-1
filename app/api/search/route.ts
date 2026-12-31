import { prisma } from "@/server/db/client";
import { requireUser } from "@/server/auth/session";
import { jsonError } from "@/server/http/errors";

export async function GET(request: Request) {
  try {
    const user = await requireUser();
    const q = new URL(request.url).searchParams.get("q")?.toLowerCase() ?? "";
    const sites = await prisma.site.findMany({ where: { workspaceId: user.workspaceId } });
    const issues = await prisma.issue.findMany({ where: { workspaceId: user.workspaceId }, take: 20 });
    const pages = await prisma.wpPage.findMany({
      where: { site: { workspaceId: user.workspaceId } },
      take: 20,
    });
    const results = [
      ...sites.map((site) => ({ label: site.name, href: `/sites/${site.id}` })),
      ...pages.map((page) => ({ label: page.url, href: `/pages/${page.id}` })),
      ...issues.map((issue) => ({ label: issue.title, href: "/audits" })),
    ].filter((item) => !q || item.label.toLowerCase().includes(q));
    return Response.json({ results });
  } catch (error) {
    return jsonError(error);
  }
}
