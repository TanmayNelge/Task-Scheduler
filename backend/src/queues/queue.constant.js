export const QUEUE_NAME = 'main-task-queue';

export const JOB_TYPES = Object.freeze({
  PROCESS_VIDEO: 'PROCESS_VIDEO',
  SEND_BATCH_EMAILS: 'SEND_BATCH_EMAILS',
  GENERATE_REPORT: 'GENERATE_REPORT',
  RESIZE_IMAGE: 'RESIZE_IMAGE',
});

// Default job options applied unless overridden per-job
export const DEFAULT_JOB_OPTIONS = {
  attempts: 5,
  backoff: {
    type: 'exponential',
    delay: 2000,
  },
  removeOnComplete: {
    age: 3600, // keeping completed jobs for 1 hour or 1000 counts
    count: 1000,
  },
  removeOnFail: {
    age: 24 * 3600, // keeping failed jobs for 24 hours
  },
};