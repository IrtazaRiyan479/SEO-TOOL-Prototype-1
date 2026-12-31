export class AppError extends Error {
  status: number;
  code: string;

  constructor(message: string, status = 400, code = "BAD_REQUEST") {
    super(message);
    this.status = status;
    this.code = code;
  }
}

export function jsonError(error: unknown) {
  if (error instanceof AppError) {
    return Response.json({ error: error.message, code: error.code }, { status: error.status });
  }
  if (error && typeof error === "object" && "status" in error && "code" in error) {
    const typed = error as { message: string; status: number; code: string };
    return Response.json({ error: typed.message, code: typed.code }, { status: typed.status });
  }
  if (isDatabaseUnavailable(error)) {
    console.error(error);
    return Response.json(
      {
        error: "The database is not running. Start the local database, then try again.",
        code: "DATABASE_UNAVAILABLE",
      },
      { status: 503 }
    );
  }
  console.error(error);
  return Response.json({ error: "Unexpected server error", code: "INTERNAL" }, { status: 500 });
}

function isDatabaseUnavailable(error: unknown) {
  if (!error || typeof error !== "object") return false;
  const typed = error as { code?: string; message?: string };
  return typed.code === "ECONNREFUSED" || Boolean(typed.message?.includes("ECONNREFUSED"));
}
