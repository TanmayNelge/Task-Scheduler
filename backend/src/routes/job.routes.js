import { Router } from 'express';
import {
  createJob,
  getMetrics,
  listJobs,
  getJob,
  retryJob,
  deleteJob,
  getJobHistory,
} from '../controllers/job.controller.js';

const router = Router();

router.post('/', createJob);
router.get('/metrics', getMetrics);
router.get('/history', getJobHistory);
router.get('/:id', getJob);
router.get('/', listJobs);
router.post('/:id/retry', retryJob);
router.delete('/:id', deleteJob);

export default router;