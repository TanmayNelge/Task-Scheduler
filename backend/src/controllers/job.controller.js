import queueService from '../queues/queue.service.js';
import JobLog from '../models/job.model.js';
import { createJobSchema, validate } from '../services/validation.service.js';

// /api/jobs — enqueue a new task
export async function createJob(req, res) {
  const { jobType, payload, priority, delay } = validate(createJobSchema, req.body);

  const job = await queueService.addJob(jobType, payload, {
    ...(priority && { priority }),
    ...(delay && { delay }),
  });


  await JobLog.create({
    jobId: job.id,
    queueName: 'main-task-queue',
    jobType,
    payload,
    status: 'waiting',
  });

  res.status(201).json({
    success: true,
    data: { id: job.id, jobType, payload },
  });
}

// GET /api/jobs/metrics — counts by state, for dashboard cards
export async function getMetrics(req, res) {
  const counts = await queueService.getMetrics();
  res.json({ success: true, data: counts });
}

// GET /api/jobs?state=waiting&start=0&end=19 
export async function listJobs(req, res) {
  const { state = 'waiting', start = 0, end = 19 } = req.query;
  const jobs = await queueService.getJobsByState(state, Number(start), Number(end));
  res.json({ success: true, data: jobs });
}

// GET /api/jobs/:id
export async function getJob(req, res) {
  const job = await queueService.getJobById(req.params.id);
  if (!job) return res.status(404).json({ success: false, message: 'Job not found' });
  res.json({ success: true, data: job });
}

// POST /api/jobs/:id/retry
export async function retryJob(req, res) {
  await queueService.retryJob(req.params.id);
  res.json({ success: true, message: 'Job re-queued' });
}

// DELETE /api/jobs/:id
export async function deleteJob(req, res) {
  await queueService.removeJob(req.params.id);
  res.json({ success: true, message: 'Job removed' });
}

// GET /api/jobs/history — durable log from MongoDB for analytics/charts 
export async function getJobHistory(req, res) {
  const logs = await JobLog.find().sort({ createdAt: -1 }).limit(100);
  res.json({ success: true, data: logs });
}