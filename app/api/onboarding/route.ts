import { z } from "zod";

import { prisma } from "@/server/db/client";
import { requireUser } from "@/server/auth/session";
import { jsonError } from "@/server/http/errors";
import { upsertConnection } from "@/server/services/connections";

const schema = z.object({
  name: z.string().min(2),
  market: z.string().default("United States"),
  language: z.string().default("en"),
  monthlyCapUsd: z.number().positive(),
  siteName: z.string().min(2),
  siteUrl: z.string().url(),
  bingKey: z.string().min(8),
});

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    const body = schema.parse(await request.json());
    await prisma.workspace.update({
      where: { id: user.workspaceId },
      data: {
        name: body.name,
        market: body.market,
        language: body.language,
        monthlyCapUsd: body.monthlyCapUsd,
        onboarded: true,
      },
    });
    const site = await prisma.site.create({
      data: {
        workspaceId: user.workspaceId,
        name: body.siteName,
        url: body.siteUrl.replace(/\/$/, ""),
        bingSiteUrl: body.siteUrl,
      },
    });
    await upsertConnection({
      workspaceId: user.workspaceId,
      kind: "BING",
      secret: body.bingKey,
    });
    return Response.json({ ok: true, siteId: site.id });
  } catch (error) {
    return jsonError(error);
  }
}
