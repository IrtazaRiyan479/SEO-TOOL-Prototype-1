import { z } from "zod";

import { requireUser } from "@/server/auth/session";
import { assertRole } from "@/server/auth/roles";
import { jsonError } from "@/server/http/errors";
import { enqueueJob } from "@/server/jobs/run";

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    assertRole(user.role, "EDITOR");
    const body = z.object({ siteId: z.string(), url: z.string().url() }).parse(await request.json());
    const job = await enqueueJob({
      workspaceId: user.workspaceId,
      siteId: body.siteId,
      type: "indexnow.submit",
      payload: { url: body.url },
    });
    return Response.json({ job });
  } catch (error) {
    return jsonError(error);
  }
}
