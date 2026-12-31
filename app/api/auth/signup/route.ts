import { z } from "zod";

import { prisma } from "@/server/db/client";
import { hashPassword } from "@/server/auth/password";
import { createSession } from "@/server/auth/session";
import { AppError, jsonError } from "@/server/http/errors";

const schema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(8),
});

export async function POST(request: Request) {
  try {
    const owners = await prisma.membership.count({ where: { role: "OWNER" } });
    if (owners > 0) {
      throw new AppError("Sign-up is closed. Ask the owner to invite you.", 403, "SIGNUP_CLOSED");
    }
    const body = schema.parse(await request.json());
    const user = await prisma.user.create({
      data: {
        name: body.name,
        email: body.email.toLowerCase(),
        passwordHash: await hashPassword(body.password),
        emailVerified: true,
      },
    });
    const workspace = await prisma.workspace.create({
      data: { name: "Portfolio", slug: `portfolio-${user.id.slice(-6)}` },
    });
    await prisma.membership.create({
      data: { workspaceId: workspace.id, userId: user.id, role: "OWNER" },
    });
    await createSession(user.id);
    return Response.json({ ok: true });
  } catch (error) {
    return jsonError(error);
  }
}
