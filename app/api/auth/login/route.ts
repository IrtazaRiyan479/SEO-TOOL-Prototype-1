import { z } from "zod";

import { prisma } from "@/server/db/client";
import { verifyPassword } from "@/server/auth/password";
import { createSession } from "@/server/auth/session";
import { jsonError, AppError } from "@/server/http/errors";
import { writeAudit } from "@/server/services/audit-log";
import { decryptSecret } from "@/server/crypto/secrets";
import { verifySync } from "otplib";

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  totp: z.string().optional(),
});

export async function POST(request: Request) {
  try {
    const body = schema.parse(await request.json());
    const user = await prisma.user.findUnique({
      where: { email: body.email.toLowerCase() },
      include: { memberships: true },
    });
    const ip = request.headers.get("x-forwarded-for");
    if (!user || !(await verifyPassword(body.password, user.passwordHash))) {
      if (user?.memberships[0]) {
        await writeAudit({
          workspaceId: user.memberships[0].workspaceId,
          actorId: user.id,
          action: "login.failed",
          entity: "user",
          entityId: user.id,
          ip,
        });
      }
      throw new AppError("Invalid email or password", 401, "INVALID_CREDENTIALS");
    }
    if (user.totpEnabled) {
      if (!body.totp || !user.totpSecretEnc) {
        return Response.json({ error: "Two-factor code required", code: "TOTP_REQUIRED" }, { status: 401 });
      }
      const secret = decryptSecret(user.totpSecretEnc);
      const result = verifySync({ token: body.totp, secret });
      if (!result.valid) throw new AppError("Invalid two-factor code", 401, "INVALID_TOTP");
    }
    await createSession(user.id, ip ?? undefined, request.headers.get("user-agent") ?? undefined);
    if (user.memberships[0]) {
      await writeAudit({
        workspaceId: user.memberships[0].workspaceId,
        actorId: user.id,
        action: "login",
        entity: "user",
        entityId: user.id,
        ip,
      });
    }
    return Response.json({ ok: true });
  } catch (error) {
    return jsonError(error);
  }
}
