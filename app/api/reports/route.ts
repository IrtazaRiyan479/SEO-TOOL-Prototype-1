import { prisma } from "@/server/db/client";
import { requireUser } from "@/server/auth/session";
import { assertRole } from "@/server/auth/roles";
import { jsonError } from "@/server/http/errors";
import { generateWeeklyReport } from "@/server/services/reports";

export async function GET() {
  try {
    const user = await requireUser();
    const reports = await prisma.report.findMany({
      where: { workspaceId: user.workspaceId },
      orderBy: { createdAt: "desc" },
    });
    return Response.json({ reports });
  } catch (error) {
    return jsonError(error);
  }
}

export async function POST() {
  try {
    const user = await requireUser();
    assertRole(user.role, "EDITOR");
    const end = new Date();
    const start = new Date();
    start.setDate(end.getDate() - 6);
    const report = await generateWeeklyReport(user.workspaceId, start, end);
    return Response.json({ report });
  } catch (error) {
    return jsonError(error);
  }
}
