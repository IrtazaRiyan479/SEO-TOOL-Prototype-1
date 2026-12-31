import { requireUser } from "@/server/auth/session";
import { jsonError } from "@/server/http/errors";
import { buildWorkbook } from "@/server/services/excel";
import { writeAudit } from "@/server/services/audit-log";

export async function GET() {
  try {
    const user = await requireUser();
    const workbook = await buildWorkbook(user.workspaceId);
    const buffer = await workbook.xlsx.writeBuffer();
    await writeAudit({
      workspaceId: user.workspaceId,
      actorId: user.id,
      action: "export",
      entity: "workbook",
    });
    return new Response(Buffer.from(buffer), {
      headers: {
        "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": "attachment; filename=orbit-rank.xlsx",
      },
    });
  } catch (error) {
    return jsonError(error);
  }
}
