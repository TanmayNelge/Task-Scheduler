import { QueueEvents } from 'bullmq';
import connection from '../config/redis.js';
import { QUEUE_NAME } from '../queues/queue.constants.js';
import JobLog from '../models/job.model.js';


export function initQueueEvents(io) {
  const queueEvents = new QueueEvents(QUEUE_NAME, { connection });

  queueEvents.on('waiting', ({ jobId }) => {
    io.emit('job:waiting', { jobId });
  });

  queueEvents.on('active', async ({ jobId }) => {
    await JobLog.findOneAndUpdate(
      { jobId },
      { status: 'active', startedAt: new Date() }
    );
    io.emit('job:active', { jobId });
  });

  queueEvents.on('progress', ({ jobId, data }) => {
    io.emit('job:progress', { jobId, progress: data });
  });

  queueEvents.on('completed', async ({ jobId, returnvalue }) => {
    await JobLog.findOneAndUpdate(
      { jobId },
      { status: 'completed', result: returnvalue, finishedAt: new Date() }
    );
    io.emit('job:completed', { jobId, result: returnvalue });
  });

  queueEvents.on('failed', async ({ jobId, failedReason }) => {
    await JobLog.findOneAndUpdate(
      { jobId },
      { status: 'failed', failedReason, finishedAt: new Date() }
    );
    io.emit('job:failed', { jobId, reason: failedReason });
  });

  console.log('[queue-events] listening for job state transitions');
  return queueEvents;
}