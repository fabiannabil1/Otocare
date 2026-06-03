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
const adminCtrl = __importStar(require("../controllers/admin.controller"));
const auth_1 = require("../middlewares/auth");
const router = (0, express_1.Router)();
// Semua route admin butuh login + role ADMIN
router.use(auth_1.authenticate, (0, auth_1.authorize)('ADMIN'));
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
exports.default = router;
//# sourceMappingURL=admin.routes.js.map