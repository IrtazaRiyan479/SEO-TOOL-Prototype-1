import { getSessionUser } from "@/server/auth/session";
import { jsonError } from "@/server/http/errors";
import { prisma } from "@/server/db/client";

export async function GET() {
  try {
    const user = await getSessionUser();
    if (!user) return Response.json({ error: "Unauthenticated", code: "UNAUTHENTICATED" }, { status: 401 });
    const workspace = await prisma.workspace.findUnique({ where: { id: user.workspaceId } });
    const ownerCount = await prisma.membership.count({ where: { role: "OWNER" } });
    return Response.json({
      user,
      workspace,
      signupOpen: ownerCount === 0,
      googleOauth: Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET),
    });
  } catch (error) {
    return jsonError(error);
  }
}
