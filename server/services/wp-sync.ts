import { prisma } from "@/server/db/client";
import { pluginPages, pluginVersion } from "@/server/adapters/wordpress/client";
import { readConnectionSecret } from "@/server/services/connections";
import { AppError } from "@/server/http/errors";

export async function syncWordpress(workspaceId: string, siteId: string) {
  const site = await prisma.site.findFirst({ where: { id: siteId, workspaceId } });
  if (!site) throw new AppError("Site not found", 404, "NOT_FOUND");
  const connection = await readConnectionSecret(workspaceId, "WORDPRESS", siteId);
  if (!connection) throw new AppError("WordPress is not connected", 400, "WP_DISCONNECTED");
  const parsed = JSON.parse(connection.secret) as { username: string; password: string };
  const version = await pluginVersion(site.url, parsed.username, parsed.password);
  await prisma.site.update({
    where: { id: siteId },
    data: { pluginVersion: version, pluginOk: Boolean(version) },
  });
  if (!version) {
    throw new AppError("plugin required", 409, "PLUGIN_REQUIRED");
  }
  const payload = await pluginPages(site.url, parsed.username, parsed.password);
  const pages = (payload?.pages ?? []) as Array<Record<string, unknown>>;
  for (const page of pages) {
    await prisma.wpPage.upsert({
      where: {
        siteId_wpId_type: {
          siteId,
          wpId: Number(page.wpId),
          type: String(page.type || "post"),
        },
      },
      update: {
        url: String(page.url || ""),
        title: (page.title as string) ?? null,
        contentHtml: (page.contentHtml as string) ?? null,
        rankMathTitle: (page.rankMathTitle as string) ?? null,
        rankMathDescription: (page.rankMathDescription as string) ?? null,
        focusKeyword: (page.focusKeyword as string) ?? null,
        canonical: (page.canonical as string) ?? null,
        robots: (page.robots as string) ?? null,
        schemaJson: (page.schema as object) ?? undefined,
        headings: (page.headings as object) ?? undefined,
        images: (page.images as object) ?? undefined,
        links: (page.links as object) ?? undefined,
        affiliateDisclosure: Boolean(page.affiliateDisclosure),
        wordCount: typeof page.wordCount === "number" ? page.wordCount : null,
        retrievedAt: new Date(),
        source: "wordpress",
      },
      create: {
        siteId,
        wpId: Number(page.wpId),
        type: String(page.type || "post"),
        url: String(page.url || ""),
        title: (page.title as string) ?? null,
        contentHtml: (page.contentHtml as string) ?? null,
        rankMathTitle: (page.rankMathTitle as string) ?? null,
        rankMathDescription: (page.rankMathDescription as string) ?? null,
        focusKeyword: (page.focusKeyword as string) ?? null,
        canonical: (page.canonical as string) ?? null,
        robots: (page.robots as string) ?? null,
        schemaJson: (page.schema as object) ?? undefined,
        headings: (page.headings as object) ?? undefined,
        images: (page.images as object) ?? undefined,
        links: (page.links as object) ?? undefined,
        affiliateDisclosure: Boolean(page.affiliateDisclosure),
        wordCount: typeof page.wordCount === "number" ? page.wordCount : null,
        retrievedAt: new Date(),
        source: "wordpress",
      },
    });
  }
  return { pages: pages.length, pluginVersion: version };
}
