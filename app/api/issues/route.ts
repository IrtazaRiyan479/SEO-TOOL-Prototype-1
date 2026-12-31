import { prisma } from "@/server/db/client";
import { requireUser } from "@/server/auth/session";
import { jsonError } from "@/server/http/errors";

export async function GET(request: Request) {
  try {
    const user = await requireUser();
    const url = new URL(request.url);
    const siteId = url.searchParams.get("siteId") ?? undefined;
    const issues = await prisma.issue.findMany({
      where: { workspaceId: user.workspaceId, siteId },
      orderBy: { createdAt: "desc" },
    });
    return Response.json({ issues });
  } catch (error) {
    return jsonError(error);
  }
}
