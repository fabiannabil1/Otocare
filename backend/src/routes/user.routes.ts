import { Router } from 'express';
import * as userCtrl from '../controllers/user.controller';
import { authenticate, authorize } from '../middlewares/auth';

const router = Router();

// === AUTH (Public) ===
router.post('/auth/register', userCtrl.register);
router.post('/auth/login', userCtrl.login);

// === PUBLIC DATA (bisa diakses tanpa login) ===
router.get('/services', userCtrl.getServices);
router.get('/mitra', userCtrl.getActiveMitra);

// === KENDARAAN (Protected) ===
router.post('/vehicles', authenticate, userCtrl.registerVehicle);
router.get('/vehicles', authenticate, userCtrl.getMyVehicles);

// === ORDER (Protected - butuh login customer) ===
router.post('/orders', authenticate, userCtrl.createOrder);
router.get('/orders', authenticate, userCtrl.getMyOrders);
router.get('/orders/:id', authenticate, userCtrl.getOrderDetail);
router.post('/orders/:id/approve', authenticate, userCtrl.approveOrder);

// === PROFILE (Protected) ===
router.get('/profile', authenticate, userCtrl.getProfile);
router.patch('/profile', authenticate, userCtrl.updateProfile);

// === DRIVER ONLY ===
router.patch('/orders/:id/driver-status', authenticate, authorize('DRIVER'), userCtrl.driverUpdateStatus);

export default router;
