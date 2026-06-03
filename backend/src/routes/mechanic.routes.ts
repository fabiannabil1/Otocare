import { Router } from 'express';
import * as mechanicCtrl from '../controllers/mechanic.controller';
import { authenticate, authorize } from '../middlewares/auth';

const router = Router();

// === PROFILE (Protected — MECHANIC only) ===
router.get('/mechanic/profile', authenticate, authorize('MECHANIC'), mechanicCtrl.getProfile);

// === JOBS (Protected — MECHANIC only) ===
// NOTE: /jobs/active must come BEFORE /jobs/:id to avoid "active" being treated as an :id param
router.get('/mechanic/jobs/active', authenticate, authorize('MECHANIC'), mechanicCtrl.getActiveJob);
router.get('/mechanic/jobs', authenticate, authorize('MECHANIC'), mechanicCtrl.getJobs);
router.get('/mechanic/jobs/:id', authenticate, authorize('MECHANIC'), mechanicCtrl.getJobDetail);

// === WORKFLOW ACTIONS ===
router.put('/mechanic/jobs/:id/start', authenticate, authorize('MECHANIC'), mechanicCtrl.startJob);
router.put('/mechanic/jobs/:id/complete', authenticate, authorize('MECHANIC'), mechanicCtrl.completeJob);

export default router;
