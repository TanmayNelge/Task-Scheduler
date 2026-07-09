import { Queue } from 'bullmq';
import connection from '../config/redis.js';
import { QUEUE_NAME, DEFAULT_JOB_OPTIONS } from './queue.constants.js';


class QueueService {
  constructor() {
    this.queue = new Queue(QUEUE_NAME, { connection });
  }

  /**
   * Enqueue a new job.
   * @param {string} jobType - one of JOB_TYPES
   * @param {object} payload - arbitrary job data
   * @param {object} opts - override default job options (e.g. priority, delay)
   */
  async addJob(jobType, payload = {}, opts = {}) {
    const job = await this.queue.add(jobType, payload, {
      ...DEFAULT_JOB_OPTIONS,
      ...opts,
    });
    return job;
  }

  // returning count of each state of jobs in the queue
  async getMetrics() {
    const counts = await this.queue.getJobCounts(
      'waiting',
      'active',
      'completed',
      'failed',
      'delayed',
      'paused'
    );
    return counts;
  }

  // new entry first and list of jobs in that state
  async getJobsByState(state = 'waiting', start = 0, end = 19) {
    const jobs = await this.queue.getJobs([state], start, end, false);
    return Promise.all(
      jobs.map(async (job) => ({
        id: job.id,
        name: job.name,
        data: job.data,
        progress: job.progress,
        attemptsMade: job.attemptsMade,
        timestamp: job.timestamp,
        state: await job.getState(),
      }))
    );
  }

  async getJobById(id) {
    const job = await this.queue.getJob(id);
    if (!job) return null;
    return {
      id: job.id,
      name: job.name,
      data: job.data,
      progress: job.progress,
      attemptsMade: job.attemptsMade,
      state: await job.getState(),
      returnvalue: job.returnvalue,
      failedReason: job.failedReason,
    };
  }

  async retryJob(id) {
    const job = await this.queue.getJob(id);
    if (!job) throw new Error('Job not found');
    await job.retry();
    return true;
  }

  async removeJob(id) {
    const job = await this.queue.getJob(id);
    if (!job) throw new Error('Job not found');
    await job.remove();
    return true;
  }

  async pauseQueue() {
    await this.queue.pause();
  }

  async resumeQueue() {
    await this.queue.resume();
  }

  getRawQueue() {
    return this.queue;
  }
}

// one connection per process for all queue operations
export default new QueueService();