import { prisma } from "@/server/db/client";
import { requireUser } from "@/server/auth/session";
import { assertRole } from "@/server/auth/roles";
import { AppError, jsonError } from "@/server/http/errors";

export async function GET() {
  try {
    const user = await requireUser();
    const imports = await prisma.aiVisibilityImport.findMany({
      where: { workspaceId: user.workspaceId },
      orderBy: { createdAt: "desc" },
    });
    return Response.json({ imports });
  } catch (error) {
    return jsonError(error);
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    assertRole(user.role, "EDITOR");
    const form = await request.formData();
    const siteId = String(form.get("siteId") || "");
    const file = form.get("file");
    if (!(file instanceof File) || !siteId) {
      throw new AppError("Site and CSV/XLSX file are required", 400, "BAD_REQUEST");
    }
    const text = await file.text();
    const lines = text.split(/\r?\n/).filter(Boolean);
    const rows = lines.slice(1).map((line) => {
      const [query, topic, citations] = line.split(",");
      return { query, topic, citations };
    });
    const saved = await prisma.aiVisibilityImport.create({
      data: {
        workspaceId: user.workspaceId,
        siteId,
        filename: file.name,
        asOf: new Date(),
        rows,
      },
    });
    return Response.json({ import: saved });
  } catch (error) {
    return jsonError(error);
  }
}
