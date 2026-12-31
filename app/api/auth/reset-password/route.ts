import { z } from "zod";

import { prisma } from "@/server/db/client";
import { hashPassword } from "@/server/auth/password";
import { hashToken } from "@/server/crypto/secrets";
import { AppError, jsonError } from "@/server/http/errors";

const schema = z.object({
  token: z.string().min(16),
  password: z.string().min(8),
});

export async function POST(request: Request) {
  try {
    const body = schema.parse(await request.json());
    const row = await prisma.passwordReset.findUnique({
      where: { tokenHash: hashToken(body.token) },
    });
    if (!row || row.usedAt || row.expiresAt < new Date()) {
      throw new AppError("Reset link is invalid or expired", 400, "RESET_INVALID");
    }
    await prisma.user.update({
      where: { id: row.userId },
      data: { passwordHash: await hashPassword(body.password) },
    });
    await prisma.passwordReset.update({
      where: { id: row.id },
      data: { usedAt: new Date() },
    });
    await prisma.session.updateMany({
      where: { userId: row.userId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
    return Response.json({ ok: true });
  } catch (error) {
    return jsonError(error);
  }
}
