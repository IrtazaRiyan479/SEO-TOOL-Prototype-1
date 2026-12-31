import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client";
import { hashPassword } from "../server/auth/password";

async function main() {
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password) {
    throw new Error("ADMIN_EMAIL and ADMIN_PASSWORD are required to seed");
  }
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is required to seed");
  }

  const prisma = new PrismaClient({
    adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
  });

  const passwordHash = await hashPassword(password);
  const user = await prisma.user.upsert({
    where: { email },
    update: { passwordHash, name: "Owner" },
    create: { email, passwordHash, name: "Owner", emailVerified: true },
  });

  const workspace = await prisma.workspace.upsert({
    where: { slug: "portfolio" },
    update: {},
    create: {
      name: "Portfolio",
      slug: "portfolio",
      monthlyCapUsd: 25,
      onboarded: false,
    },
  });

  await prisma.membership.upsert({
    where: { workspaceId_userId: { workspaceId: workspace.id, userId: user.id } },
    update: { role: "OWNER" },
    create: { workspaceId: workspace.id, userId: user.id, role: "OWNER" },
  });

  const permissions = [
    "sites.write",
    "sync.run",
    "fixes.approve",
    "fixes.undo",
    "credentials.write",
    "caps.write",
    "roles.write",
    "export.run",
  ];
  for (const role of ["OWNER", "ADMIN", "EDITOR", "VIEWER"] as const) {
    for (const permission of permissions) {
      const allowed =
        role === "OWNER" ||
        role === "ADMIN" ||
        (role === "EDITOR" && !["credentials.write", "caps.write", "roles.write"].includes(permission));
      await prisma.rolePermission.upsert({
        where: {
          workspaceId_role_permission: {
            workspaceId: workspace.id,
            role,
            permission,
          },
        },
        update: { allowed: role === "VIEWER" ? permission === "export.run" : allowed },
        create: {
          workspaceId: workspace.id,
          role,
          permission,
          allowed: role === "VIEWER" ? permission === "export.run" : allowed,
        },
      });
    }
  }

  await prisma.$disconnect();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
