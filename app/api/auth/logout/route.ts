import { destroySession } from "@/server/auth/session";
import { jsonError } from "@/server/http/errors";

export async function POST() {
  try {
    await destroySession();
    return Response.json({ ok: true });
  } catch (error) {
    return jsonError(error);
  }
}
