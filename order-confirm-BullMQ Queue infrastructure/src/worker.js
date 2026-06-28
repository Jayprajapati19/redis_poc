import { Worker } from "bullmq";
import { connection } from "./queue.js";

const worker = new Worker(
  "emails",
  async (job) => {

    console.log("Processing...", job.id);

    await new Promise((resolve) =>
      setTimeout(resolve, 1500)
    );

    console.log("Email sent to:", job.data.to);

  },
  {
    connection,
  }
);

worker.on("completed", (job) => {
  console.log("Job Completed:", job.id);
});

worker.on("failed", (job, err) => {
  console.log("Job Failed:", err.message);
});

console.log("Worker Started...");