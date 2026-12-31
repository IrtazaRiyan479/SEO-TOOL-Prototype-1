import { spawnSync } from "node:child_process";
import { createConnection } from "node:net";
import { config } from "dotenv";

config();

const LOCAL_PORT = 51214;

function portOpen(port) {
  return new Promise((resolve) => {
    const socket = createConnection({ host: "127.0.0.1", port }, () => {
      socket.end();
      resolve(true);
    });
    socket.on("error", () => resolve(false));
  });
}

function usesLocalPrismaDev() {
  const url = process.env.DATABASE_URL ?? "";
  return url.includes(`localhost:${LOCAL_PORT}`) || url.includes(`127.0.0.1:${LOCAL_PORT}`);
}

async function waitForPort(port, timeoutMs = 30000) {
  const started = Date.now();
  while (Date.now() - started < timeoutMs) {
    if (await portOpen(port)) return;
    await new Promise((resolve) => setTimeout(resolve, 400));
  }
  throw new Error(`Local database did not start on port ${port}`);
}

if (usesLocalPrismaDev() && !(await portOpen(LOCAL_PORT))) {
  console.log("Starting local Prisma database...");
  const result = spawnSync("npx", ["prisma", "dev", "--name", "orbit-rank", "--detach"], {
    stdio: "inherit",
    shell: true,
  });
  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
  await waitForPort(LOCAL_PORT);
}
