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
const mitraCtrl = __importStar(require("../controllers/mitra.controller"));
const auth_1 = require("../middlewares/auth");
const upload_1 = require("../middlewares/upload");
const router = (0, express_1.Router)();
// === AUTH MITRA (Public) ===
router.post('/auth/register', upload_1.upload.single('image'), mitraCtrl.register);
router.post('/auth/login', mitraCtrl.login);
// === JOBS (Protected - butuh login mitra) ===
router.get('/jobs', auth_1.authenticate, (0, auth_1.authorize)('MITRA'), mitraCtrl.getActiveJobs);
router.get('/jobs/history', auth_1.authenticate, (0, auth_1.authorize)('MITRA'), mitraCtrl.getJobHistory);
router.get('/jobs/:id', auth_1.authenticate, (0, auth_1.authorize)('MITRA'), mitraCtrl.getJobDetail);
router.patch('/jobs/:id/diagnose', auth_1.authenticate, (0, auth_1.authorize)('MITRA'), mitraCtrl.inputDiagnosis);
router.post('/jobs/:id/add-items', auth_1.authenticate, (0, auth_1.authorize)('MITRA'), mitraCtrl.addExtraItems);
router.patch('/jobs/:id/status', auth_1.authenticate, (0, auth_1.authorize)('MITRA'), mitraCtrl.updateJobStatus);
// === PRODUCTS (Protected) ===
router.get('/products', auth_1.authenticate, (0, auth_1.authorize)('MITRA'), mitraCtrl.getProducts);
router.post('/products', auth_1.authenticate, (0, auth_1.authorize)('MITRA'), upload_1.upload.single('image'), mitraCtrl.addProduct);
router.delete('/products/:id', auth_1.authenticate, (0, auth_1.authorize)('MITRA'), mitraCtrl.deleteProduct);
// === PROFILE (Protected) ===
router.get('/profile', auth_1.authenticate, (0, auth_1.authorize)('MITRA'), mitraCtrl.getProfile);
router.patch('/profile', auth_1.authenticate, (0, auth_1.authorize)('MITRA'), upload_1.upload.single('image'), mitraCtrl.updateProfile);
// === MECHANICS (Protected) ===
router.get('/mechanics', auth_1.authenticate, (0, auth_1.authorize)('MITRA'), mitraCtrl.getMechanics);
router.post('/mechanics', auth_1.authenticate, (0, auth_1.authorize)('MITRA'), mitraCtrl.addMechanic);
router.delete('/mechanics/:id', auth_1.authenticate, (0, auth_1.authorize)('MITRA'), mitraCtrl.deleteMechanic);
router.post('/jobs/:id/assign', auth_1.authenticate, (0, auth_1.authorize)('MITRA'), mitraCtrl.assignMechanic);
router.post('/jobs/:id/confirm-receipt', auth_1.authenticate, (0, auth_1.authorize)('MITRA'), mitraCtrl.confirmReceipt);
exports.default = router;
//# sourceMappingURL=mitra.routes.js.map