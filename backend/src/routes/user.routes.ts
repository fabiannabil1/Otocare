import { Router } from 'express';
import * as userCtrl from '../controllers/user.controller';
import { authenticate, authorize } from '../middlewares/auth';
import { upload } from '../middlewares/upload';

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
router.patch('/vehicles/:vehicleId/nickname', authenticate, userCtrl.renameVehicle);

// === ORDER (Protected - butuh login customer) ===
router.post('/orders', authenticate, userCtrl.createOrder);
router.get('/orders', authenticate, userCtrl.getMyOrders);
router.get('/orders/:id', authenticate, userCtrl.getOrderDetail);
router.post('/orders/:id/approve', authenticate, userCtrl.approveOrder);

// === PHASE 2: APPROVAL & PHOTO (Customer) ===
router.put('/orders/:orderId/approvals/:approvalId/respond', authenticate, userCtrl.respondApproval);
router.get('/orders/:orderId/approvals', authenticate, userCtrl.getOrderApprovals);
router.get('/orders/:orderId/photos', authenticate, userCtrl.getOrderPhotos);

// === PROFILE (Protected) ===
router.get('/profile', authenticate, userCtrl.getProfile);
router.patch('/profile', authenticate, userCtrl.updateProfile);
router.post('/profile/photo', authenticate, upload.single('photo'), userCtrl.uploadProfilePhoto);

// === ALAMAT (Protected - Multi Address) ===
router.get('/addresses', authenticate, userCtrl.getAddresses);
router.post('/addresses', authenticate, userCtrl.addAddress);
router.patch('/addresses/:addressId', authenticate, userCtrl.updateAddress);
router.delete('/addresses/:addressId', authenticate, userCtrl.deleteAddress);
router.patch('/addresses/:addressId/default', authenticate, userCtrl.setDefaultAddress);
// === DRIVER ONLY ===
router.patch('/orders/:id/driver-status', authenticate, authorize('DRIVER'), userCtrl.driverUpdateStatus);

export default router;
