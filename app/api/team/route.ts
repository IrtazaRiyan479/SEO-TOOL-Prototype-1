import { z } from "zod";

import { prisma } from "@/server/db/client";
import { requireUser } from "@/server/auth/session";
import { assertRole } from "@/server/auth/roles";
import { jsonError } from "@/server/http/errors";
import { hashPassword, randomPassword } from "@/server/auth/password";
import { writeAudit } from "@/server/services/audit-log";

export async function GET() {
  try {
    const user = await requireUser();
    const members = await prisma.membership.findMany({
      where: { workspaceId: user.workspaceId },
      include: { user: true },
    });
    const invitations = await prisma.invitation.findMany({ where: { workspaceId: user.workspaceId } });
    const permissions = await prisma.rolePermission.findMany({ where: { workspaceId: user.workspaceId } });
    return Response.json({
      members: members.map((member) => ({
        id: member.user.id,
        email: member.user.email,
        name: member.user.name,
        role: member.role,
      })),
      invitations,
      permissions,
      smtpConfigured: Boolean(process.env.SMTP_HOST),
    });
  } catch (error) {
    return jsonError(error);
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    assertRole(user.role, "ADMIN");
    const body = z
      .object({
        email: z.string().email(),
        name: z.string().min(2),
        role: z.enum(["ADMIN", "EDITOR", "VIEWER"]),
      })
      .parse(await request.json());
    const password = randomPassword();
    const created = await prisma.user.create({
      data: {
        email: body.email.toLowerCase(),
        name: body.name,
        passwordHash: await hashPassword(password),
        emailVerified: true,
      },
    });
    await prisma.membership.create({
      data: { workspaceId: user.workspaceId, userId: created.id, role: body.role },
    });
    await writeAudit({
      workspaceId: user.workspaceId,
      actorId: user.id,
      action: "role.change",
      entity: "user",
      entityId: created.id,
      after: { role: body.role },
    });
    return Response.json({
      user: { id: created.id, email: created.email },
      oneTimePassword: password,
      emailSent: false,
      smtpConfigured: Boolean(process.env.SMTP_HOST),
    });
  } catch (error) {
    return jsonError(error);
  }
}
