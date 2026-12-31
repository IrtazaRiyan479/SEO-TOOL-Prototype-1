import { prisma } from "@/server/db/client";
import { requireUser } from "@/server/auth/session";
import { jsonError } from "@/server/http/errors";
import { spendHardStop } from "@/server/domain/spend";

export async function GET() {
  try {
    const user = await requireUser();
    const workspace = await prisma.workspace.findUniqueOrThrow({ where: { id: user.workspaceId } });
    const start = new Date();
    start.setDate(1);
    start.setHours(0, 0, 0, 0);
    const rows = await prisma.spendLedger.findMany({
      where: { workspaceId: user.workspaceId, createdAt: { gte: start } },
      orderBy: { createdAt: "desc" },
    });
    const spent = rows.reduce((sum, row) => sum + row.amountUsd, 0);
    return Response.json({
      cap: workspace.monthlyCapUsd,
      spent,
      hardStop: spendHardStop(spent, workspace.monthlyCapUsd),
      rows,
      stripeConfigured: Boolean(process.env.STRIPE_SECRET_KEY),
    });
  } catch (error) {
    return jsonError(error);
  }
}
