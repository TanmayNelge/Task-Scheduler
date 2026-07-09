import { Router } from 'express';
import jobRoutes from './job.routes.js';

const router = Router();

router.use('/jobs', jobRoutes);
router.get('/health', (req, res) => res.json({ success: true, status: 'ok' }));

export default router;