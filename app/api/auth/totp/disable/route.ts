import { z } from "zod";
import { verifySync } from "otplib";

import { prisma } from "@/server/db/client";
import { requireUser } from "@/server/auth/session";
import { decryptSecret } from "@/server/crypto/secrets";
import { AppError, jsonError } from "@/server/http/errors";

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    const body = z.object({ code: z.string().min(6) }).parse(await request.json());
    const row = await prisma.user.findUniqueOrThrow({ where: { id: user.id } });
    if (!row.totpEnabled || !row.totpSecretEnc) {
      throw new AppError("Two-factor is not enabled", 400, "TOTP_DISABLED");
    }
    const result = verifySync({ token: body.code, secret: decryptSecret(row.totpSecretEnc) });
    if (!result.valid) throw new AppError("Invalid two-factor code", 400, "INVALID_TOTP");
    await prisma.user.update({
      where: { id: user.id },
      data: { totpEnabled: false, totpSecretEnc: null },
    });
    return Response.json({ ok: true });
  } catch (error) {
    return jsonError(error);
  }
}
