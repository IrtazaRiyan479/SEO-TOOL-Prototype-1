import { prisma } from "@/server/db/client";
import { requireUser } from "@/server/auth/session";
import { jsonError } from "@/server/http/errors";
import { dataForSeoConfigured } from "@/server/adapters/dataforseo/client";
import { mozConfigured } from "@/server/adapters/moz/client";
import { ahrefsConfigured } from "@/server/adapters/ahrefs/client";

export async function GET() {
  try {
    const user = await requireUser();
    const rows = await prisma.competitorRow.findMany({ where: { workspaceId: user.workspaceId } });
    return Response.json({
      rows,
      providers: {
        dataforseo: dataForSeoConfigured() ? "configured" : "not_configured",
        moz: mozConfigured() ? "configured" : "not_configured",
        ahrefs: ahrefsConfigured() ? "configured" : "not_configured",
      },
    });
  } catch (error) {
    return jsonError(error);
  }
}
