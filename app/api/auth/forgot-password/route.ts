import { randomBytes } from "crypto";
import { z } from "zod";

import { prisma } from "@/server/db/client";
import { hashToken } from "@/server/crypto/secrets";
import { jsonError } from "@/server/http/errors";

const schema = z.object({ email: z.string().email() });

export async function POST(request: Request) {
  try {
    const body = schema.parse(await request.json());
    const smtpConfigured = Boolean(process.env.SMTP_HOST);
    const user = await prisma.user.findUnique({ where: { email: body.email.toLowerCase() } });
    let resetPath: string | null = null;

    if (user) {
      const token = randomBytes(32).toString("hex");
      await prisma.passwordReset.create({
        data: {
          userId: user.id,
          tokenHash: hashToken(token),
          expiresAt: new Date(Date.now() + 1000 * 60 * 30),
        },
      });
      resetPath = `/reset-password?token=${token}`;
    }

    return Response.json({
      ok: true,
      smtpConfigured,
      emailSent: false,
      message: smtpConfigured
        ? "SMTP is configured, but this build stores the reset token and does not send mail automatically."
        : "SMTP is not configured, so no email was sent.",
      resetPath: smtpConfigured ? null : resetPath,
    });
  } catch (error) {
    return jsonError(error);
  }
}
