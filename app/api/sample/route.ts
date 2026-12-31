import { prisma } from "@/server/db/client";
import { requireUser, setActiveWorkspace } from "@/server/auth/session";
import { assertRole } from "@/server/auth/roles";
import { jsonError } from "@/server/http/errors";

export async function POST() {
  try {
    const user = await requireUser();
    assertRole(user.role, "ADMIN");
    const existing = await prisma.workspace.findFirst({ where: { slug: "sample-portfolio" } });
    const workspace =
      existing ??
      (await prisma.workspace.create({
        data: {
          name: "SAMPLE portfolio",
          slug: "sample-portfolio",
          isSample: true,
          onboarded: true,
        },
      }));
    await prisma.membership.upsert({
      where: { workspaceId_userId: { workspaceId: workspace.id, userId: user.id } },
      update: {},
      create: { workspaceId: workspace.id, userId: user.id, role: user.role },
    });
    const site =
      (await prisma.site.findFirst({ where: { workspaceId: workspace.id } })) ??
      (await prisma.site.create({
        data: {
          workspaceId: workspace.id,
          name: "SAMPLE site",
          url: "https://sample.orbit-rank.local",
        },
      }));
    const asOf = new Date("2026-01-15T00:00:00.000Z");
    await prisma.bingDailyStat.deleteMany({ where: { siteId: site.id } });
    await prisma.bingDailyStat.create({
      data: {
        siteId: site.id,
        date: asOf,
        clicks: 12,
        impressions: 340,
        source: "sample",
        retrievedAt: asOf,
        windowStart: asOf,
        windowEnd: asOf,
      },
    });
    await prisma.bingQueryStat.deleteMany({ where: { siteId: site.id } });
    await prisma.bingQueryStat.create({
      data: {
        siteId: site.id,
        query: "sample long tail query",
        clicks: 4,
        impressions: 80,
        avgImpressionPosition: 9,
        source: "sample",
        retrievedAt: asOf,
        windowStart: asOf,
        windowEnd: asOf,
      },
    });
    await setActiveWorkspace(workspace.id);
    return Response.json({ workspaceId: workspace.id });
  } catch (error) {
    return jsonError(error);
  }
}

export async function DELETE() {
  try {
    const user = await requireUser();
    assertRole(user.role, "ADMIN");
    const live = await prisma.membership.findFirst({
      where: { userId: user.id, workspace: { isSample: false } },
    });
    await prisma.workspace.deleteMany({ where: { slug: "sample-portfolio" } });
    if (live) await setActiveWorkspace(live.workspaceId);
    return Response.json({ ok: true, workspaceId: live?.workspaceId ?? null });
  } catch (error) {
    return jsonError(error);
  }
}
