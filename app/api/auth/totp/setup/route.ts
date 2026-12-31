import { generateSecret, generateURI } from "otplib";
import QRCode from "qrcode";

import { prisma } from "@/server/db/client";
import { requireUser } from "@/server/auth/session";
import { encryptSecret } from "@/server/crypto/secrets";
import { jsonError } from "@/server/http/errors";

export async function POST() {
  try {
    const user = await requireUser();
    const secret = generateSecret();
    await prisma.user.update({
      where: { id: user.id },
      data: { totpSecretEnc: encryptSecret(secret), totpEnabled: false },
    });
    const uri = generateURI({ issuer: "Orbit Rank", label: user.email, secret });
    const qrDataUrl = await QRCode.toDataURL(uri);
    return Response.json({ secret, uri, qrDataUrl });
  } catch (error) {
    return jsonError(error);
  }
}
