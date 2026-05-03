import { Router } from 'express';
import * as adminCtrl from '../controllers/admin.controller';
import { authenticate, authorize } from '../middlewares/auth';

const router = Router();

// Semua route admin butuh login + role ADMIN
router.use(authenticate, authorize('ADMIN'));

// === DASHBOARD ===
router.get('/dashboard', adminCtrl.getDashboard);

// === MASTER DATA (CRUD Harga) ===
router.get('/master-data', adminCtrl.getMasterData);
router.post('/master-data', adminCtrl.createMasterItem);
router.put('/master-data/:id', adminCtrl.updateMasterItem);
router.delete('/master-data/:id', adminCtrl.deleteMasterItem);

// === ORDER MANAGEMENT ===
router.get('/orders', adminCtrl.getAllOrders);
router.get('/orders/:id', adminCtrl.getOrderDetail);
router.post('/orders/:id/dispatch', adminCtrl.dispatchOrder);
router.patch('/orders/:id/status', adminCtrl.updateOrderStatus);

// === MITRA MANAGEMENT ===
router.get('/mitra', adminCtrl.getAllMitra);
router.post('/mitra', adminCtrl.createMitra);
router.put('/mitra/:id', adminCtrl.updateMitra);

// === DRIVER MANAGEMENT ===
router.get('/drivers', adminCtrl.getAllDrivers);
router.post('/drivers', adminCtrl.createDriver);

export default router;
