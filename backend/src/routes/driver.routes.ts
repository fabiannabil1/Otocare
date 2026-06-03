import { Router } from 'express';
import * as driverCtrl from '../controllers/driver.controller';
import { authenticate, authorize } from '../middlewares/auth';
import { upload } from '../middlewares/upload';

const router = Router();

// === PROFILE (Protected — DRIVER only) ===
router.get('/driver/profile', authenticate, authorize('DRIVER'), driverCtrl.getProfile);
router.put('/driver/status', authenticate, authorize('DRIVER'), driverCtrl.updateStatus);

// === ORDERS (Protected — DRIVER only) ===
// NOTE: /active must come BEFORE /:id to avoid "active" being treated as an :id param
router.get('/driver/orders/active', authenticate, authorize('DRIVER'), driverCtrl.getActiveOrder);
router.get('/driver/orders', authenticate, authorize('DRIVER'), driverCtrl.getOrders);

// === WORKFLOW ACTIONS ===
router.put('/driver/orders/:id/accept-pickup', authenticate, authorize('DRIVER'), driverCtrl.acceptPickup);
router.post('/driver/orders/:id/pickup-photo', authenticate, authorize('DRIVER'), upload.single('photo'), driverCtrl.confirmPickup);
router.put('/driver/orders/:id/arrived-workshop', authenticate, authorize('DRIVER'), driverCtrl.confirmDeliveredToWorkshop);
router.put('/driver/orders/:id/accept-delivery', authenticate, authorize('DRIVER'), driverCtrl.acceptDelivery);
router.post('/driver/orders/:id/delivery-photo', authenticate, authorize('DRIVER'), upload.single('photo'), driverCtrl.confirmDeliveredToCustomer);

// === HISTORY ===
router.get('/driver/history', authenticate, authorize('DRIVER'), driverCtrl.getHistory);

export default router;
