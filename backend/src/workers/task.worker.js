import { Worker } from 'bullmq';
import connection from '../config/redis.js';
import { QUEUE_NAME } from '../queues/queue.constants.js';
import { dispatchJob } from './jobDispatcher.js';

export function createWorker() {
  const worker = new Worker(QUEUE_NAME, dispatchJob, {
    connection,
    concurrency: 5, // process up to 5 jobs in parallel per worker instance
    limiter: {
      max: 50,     // rate limit: no more than 50 jobs
      duration: 1000, // per second — protects downstream services
    },
  });

  worker.on('completed', (job) => {
    console.log(`[worker] job ${job.id} (${job.name}) completed`);
  });

  worker.on('failed', (job, err) => {
    console.error(
      `[worker] job ${job?.id} (${job?.name}) failed (attempt ${job?.attemptsMade}): ${err.message}`
    );
  });

  worker.on('error', (err) => {
    // Worker-level errors (e.g. Redis connection issues), not job failures
    console.error('[worker] internal error:', err.message);
  });

  return worker;
}