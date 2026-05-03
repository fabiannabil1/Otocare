import { Router } from 'express';
import * as mitraCtrl from '../controllers/mitra.controller';
import { authenticate, authorize } from '../middlewares/auth';
import { upload } from '../middlewares/upload';

const router = Router();

// === AUTH MITRA (Public) ===
router.post('/auth/register', upload.single('image'), mitraCtrl.register);
router.post('/auth/login', mitraCtrl.login);

// === JOBS (Protected - butuh login mitra) ===
router.get('/jobs', authenticate, authorize('MITRA'), mitraCtrl.getActiveJobs);
router.get('/jobs/history', authenticate, authorize('MITRA'), mitraCtrl.getJobHistory);
router.get('/jobs/:id', authenticate, authorize('MITRA'), mitraCtrl.getJobDetail);
router.patch('/jobs/:id/diagnose', authenticate, authorize('MITRA'), mitraCtrl.inputDiagnosis);
router.post('/jobs/:id/add-items', authenticate, authorize('MITRA'), mitraCtrl.addExtraItems);
router.patch('/jobs/:id/status', authenticate, authorize('MITRA'), mitraCtrl.updateJobStatus);

// === PRODUCTS (Protected) ===
router.get('/products', authenticate, authorize('MITRA'), mitraCtrl.getProducts);
router.post('/products', authenticate, authorize('MITRA'), upload.single('image'), mitraCtrl.addProduct);
router.delete('/products/:id', authenticate, authorize('MITRA'), mitraCtrl.deleteProduct);

export default router;
