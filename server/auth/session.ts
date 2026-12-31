import { cookies } from "next/headers";
import { randomBytes } from "crypto";

import { prisma } from "@/server/db/client";
import { hashToken } from "@/server/crypto/secrets";
import type { Role, SessionUser } from "@/types/user";

export const SESSION_COOKIE = "orbit_session";
export const WORKSPACE_COOKIE = "orbit_workspace";
const IDLE_MS = 1000 * 60 * 60 * 12;

export async function createSession(userId: string, ip?: string, userAgent?: string) {
  const token = randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + IDLE_MS);
  await prisma.session.create({
    data: {
      userId,
      tokenHash: hashToken(token),
      ip,
      userAgent,
      expiresAt,
    },
  });
  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiresAt,
  });
  return token;
}

export async function setActiveWorkspace(workspaceId: string) {
  const store = await cookies();
  store.set(WORKSPACE_COOKIE, workspaceId, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
  });
}

export async function destroySession() {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (token) {
    await prisma.session.updateMany({
      where: { tokenHash: hashToken(token), revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }
  store.delete(SESSION_COOKIE);
  store.delete(WORKSPACE_COOKIE);
}

export async function getSessionUser(): Promise<SessionUser | null> {
  let store;
  try {
    store = await cookies();
  } catch {
    return null;
  }
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const session = await prisma.session.findUnique({
    where: { tokenHash: hashToken(token) },
    include: {
      user: {
        include: {
          memberships: { include: { workspace: true } },
        },
      },
    },
  });

  if (!session || session.revokedAt || session.expiresAt < new Date() || session.user.disabled) {
    return null;
  }

  if (Date.now() - session.lastSeenAt.getTime() > IDLE_MS) {
    await prisma.session.update({
      where: { id: session.id },
      data: { revokedAt: new Date() },
    });
    return null;
  }

  await prisma.session.update({
    where: { id: session.id },
    data: { lastSeenAt: new Date(), expiresAt: new Date(Date.now() + IDLE_MS) },
  });

  const requested = store.get(WORKSPACE_COOKIE)?.value;
  const membership =
    session.user.memberships.find((item) => item.workspaceId === requested) ??
    session.user.memberships.find((item) => !item.workspace.isSample) ??
    session.user.memberships[0];
  if (!membership) return null;

  return {
    id: session.user.id,
    email: session.user.email,
    name: session.user.name,
    role: membership.role as Role,
    workspaceId: membership.workspaceId,
    workspaceName: membership.workspace.name,
    totpEnabled: session.user.totpEnabled,
    isSampleWorkspace: membership.workspace.isSample,
  };
}

export async function requireUser() {
  const user = await getSessionUser();
  if (!user) {
    const error = new Error("Unauthenticated") as Error & { status: number; code: string };
    error.status = 401;
    error.code = "UNAUTHENTICATED";
    throw error;
  }
  return user;
}

export function assertLiveWorkspace(user: SessionUser) {
  if (user.isSampleWorkspace) {
    const error = new Error("Live connections cannot be attached to the SAMPLE workspace") as Error & {
      status: number;
      code: string;
    };
    error.status = 409;
    error.code = "SAMPLE_LOCKED";
    throw error;
  }
}
