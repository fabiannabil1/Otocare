"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const userCtrl = __importStar(require("../controllers/user.controller"));
const auth_1 = require("../middlewares/auth");
const router = (0, express_1.Router)();
// === AUTH (Public) ===
router.post('/auth/register', userCtrl.register);
router.post('/auth/login', userCtrl.login);
// === PUBLIC DATA (bisa diakses tanpa login) ===
router.get('/services', userCtrl.getServices);
router.get('/mitra', userCtrl.getActiveMitra);
// === KENDARAAN (Protected) ===
router.post('/vehicles', auth_1.authenticate, userCtrl.registerVehicle);
router.get('/vehicles', auth_1.authenticate, userCtrl.getMyVehicles);
router.patch('/vehicles/:vehicleId/nickname', auth_1.authenticate, userCtrl.renameVehicle);
// === ORDER (Protected - butuh login customer) ===
router.post('/orders', auth_1.authenticate, userCtrl.createOrder);
router.get('/orders', auth_1.authenticate, userCtrl.getMyOrders);
router.get('/orders/:id', auth_1.authenticate, userCtrl.getOrderDetail);
router.post('/orders/:id/approve', auth_1.authenticate, userCtrl.approveOrder);
// === PROFILE (Protected) ===
router.get('/profile', auth_1.authenticate, userCtrl.getProfile);
router.patch('/profile', auth_1.authenticate, userCtrl.updateProfile);
// === ALAMAT (Protected - Multi Address) ===
router.get('/addresses', auth_1.authenticate, userCtrl.getAddresses);
router.post('/addresses', auth_1.authenticate, userCtrl.addAddress);
router.patch('/addresses/:addressId', auth_1.authenticate, userCtrl.updateAddress);
router.delete('/addresses/:addressId', auth_1.authenticate, userCtrl.deleteAddress);
router.patch('/addresses/:addressId/default', auth_1.authenticate, userCtrl.setDefaultAddress);
// === DRIVER ONLY ===
router.patch('/orders/:id/driver-status', auth_1.authenticate, (0, auth_1.authorize)('DRIVER'), userCtrl.driverUpdateStatus);
exports.default = router;
//# sourceMappingURL=user.routes.js.map