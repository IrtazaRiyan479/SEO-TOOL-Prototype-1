import "dotenv/config";
import { Worker } from "bullmq";

import { runJob } from "../server/jobs/run";

const redisUrl = process.env.REDIS_URL;
if (!redisUrl) {
  console.error("REDIS_URL is required for the worker");
  process.exit(1);
}

const worker = new Worker(
  "orbit-rank",
  async (job) => {
    const jobId = String(job.data.jobId);
    await runJob(jobId);
  },
  { connection: { url: redisUrl } }
);

worker.on("failed", (job, error) => {
  console.error("Job failed", job?.id, error);
});

console.log("Orbit Rank worker started");
