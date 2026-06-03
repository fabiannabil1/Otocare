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
exports.assignMechanic = exports.deleteMechanic = exports.addMechanic = exports.getMechanics = exports.updateProfile = exports.getProfile = exports.deleteProduct = exports.addProduct = exports.getProducts = exports.updateJobStatus = exports.confirmReceipt = exports.inputDiagnosis = exports.addExtraItems = exports.getJobDetail = exports.getJobHistory = exports.getActiveJobs = exports.register = exports.login = void 0;
const mitraService = __importStar(require("../services/mitra.service"));
// POST /api/v1/mitra/auth/login
const login = async (req, res) => {
    try {
        const { phone, password } = req.body;
        if (!phone || !password) {
            res.status(400).json({ error: 'Nomor HP dan password wajib diisi.' });
            return;
        }
        const data = await mitraService.loginMitra(phone, password);
        res.json({ message: 'Login berhasil.', data });
    }
    catch (err) {
        res.status(401).json({ error: err.message });
    }
};
exports.login = login;
const register = async (req, res) => {
    try {
        const { name, ownerName, phone, address, password } = req.body;
        const imageUrl = req.file ? `/uploads/${req.file.filename}` : undefined;
        if (!name || !ownerName || !phone || !address || !password) {
            res.status(400).json({ error: 'Semua field wajib diisi.' });
            return;
        }
        const data = await mitraService.registerMitra(name, ownerName, phone, address, password, imageUrl);
        res.status(201).json({ message: 'Registrasi bengkel berhasil. Menunggu persetujuan admin.', data });
    }
    catch (err) {
        res.status(400).json({ error: err.message });
    }
};
exports.register = register;
// GET /api/v1/mitra/jobs
const getActiveJobs = async (req, res) => {
    try {
        const jobs = await mitraService.getActiveJobs(req.user.mitraId);
        res.json({ data: jobs });
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
};
exports.getActiveJobs = getActiveJobs;
// GET /api/v1/mitra/jobs/history
const getJobHistory = async (req, res) => {
    try {
        const jobs = await mitraService.getJobHistory(req.user.mitraId);
        res.json({ data: jobs });
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
};
exports.getJobHistory = getJobHistory;
// GET /api/v1/mitra/jobs/:id
const getJobDetail = async (req, res) => {
    try {
        const job = await mitraService.getJobDetail(req.params.id, req.user.mitraId);
        res.json({ data: job });
    }
    catch (err) {
        res.status(404).json({ error: err.message });
    }
};
exports.getJobDetail = getJobDetail;
// POST /api/v1/mitra/jobs/:id/add-items
const addExtraItems = async (req, res) => {
    try {
        const { itemIds } = req.body;
        if (!itemIds?.length) {
            res.status(400).json({ error: 'Minimal 1 item harus dipilih.' });
            return;
        }
        const order = await mitraService.addExtraItems(req.params.id, req.user.mitraId, itemIds);
        res.json({
            message: 'Item tambahan berhasil diajukan. Menunggu persetujuan customer.',
            data: order,
        });
    }
    catch (err) {
        res.status(400).json({ error: err.message });
    }
};
exports.addExtraItems = addExtraItems;
// PATCH /api/v1/mitra/jobs/:id/diagnose
const inputDiagnosis = async (req, res) => {
    try {
        const { diagnosis, inspectionNotes } = req.body;
        if (!diagnosis) {
            res.status(400).json({ error: 'Diagnosis wajib diisi.' });
            return;
        }
        const order = await mitraService.inputDiagnosis(req.params.id, req.user.mitraId, diagnosis, inspectionNotes);
        res.json({ message: 'Diagnosis berhasil disimpan.', data: order });
    }
    catch (err) {
        res.status(400).json({ error: err.message });
    }
};
exports.inputDiagnosis = inputDiagnosis;
const confirmReceipt = async (req, res) => {
    try {
        const order = await mitraService.confirmUnitReceipt(req.user.mitraId, req.params.id);
        res.json({ message: 'Unit motor berhasil dikonfirmasi telah diterima bengkel.', data: order });
    }
    catch (err) {
        res.status(400).json({ error: err.message });
    }
};
exports.confirmReceipt = confirmReceipt;
// PATCH /api/v1/mitra/jobs/:id/status
const updateJobStatus = async (req, res) => {
    try {
        const { status } = req.body;
        const order = await mitraService.updateMitraJobStatus(req.user.mitraId, req.params.id, status);
        res.json({ message: `Status job diubah ke ${status}.`, data: order });
    }
    catch (err) {
        res.status(400).json({ error: err.message });
    }
};
exports.updateJobStatus = updateJobStatus;
// PRODUCT MANAGEMENT
const getProducts = async (req, res) => {
    try {
        const products = await mitraService.getMitraProducts(req.user.mitraId);
        res.json({ data: products });
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
};
exports.getProducts = getProducts;
const addProduct = async (req, res) => {
    try {
        const { name, type, price, description } = req.body;
        const imageUrl = req.file ? `/uploads/${req.file.filename}` : undefined;
        if (!name || !type || !price) {
            res.status(400).json({ error: 'Nama, tipe, dan harga wajib diisi.' });
            return;
        }
        const product = await mitraService.addMitraProduct(req.user.mitraId, {
            name,
            type,
            price: parseFloat(price),
            description,
            imageUrl,
        });
        res.status(201).json({ message: 'Produk berhasil ditambahkan.', data: product });
    }
    catch (err) {
        res.status(400).json({ error: err.message });
    }
};
exports.addProduct = addProduct;
const deleteProduct = async (req, res) => {
    try {
        await mitraService.deleteMitraProduct(req.params.id, req.user.mitraId);
        res.json({ message: 'Produk berhasil dihapus.' });
    }
    catch (err) {
        res.status(400).json({ error: err.message });
    }
};
exports.deleteProduct = deleteProduct;
// PROFILE
const getProfile = async (req, res) => {
    try {
        const profile = await mitraService.getMitraProfile(req.user.mitraId);
        res.json({ data: profile });
    }
    catch (err) {
        res.status(404).json({ error: err.message });
    }
};
exports.getProfile = getProfile;
const updateProfile = async (req, res) => {
    try {
        const { name, address, latitude, longitude, maxCapacity, currentServiceCount } = req.body;
        const imageUrl = req.file ? `/uploads/${req.file.filename}` : undefined;
        const data = await mitraService.updateMitraProfile(req.user.mitraId, {
            name,
            address,
            latitude: latitude ? parseFloat(latitude) : undefined,
            longitude: longitude ? parseFloat(longitude) : undefined,
            maxCapacity: maxCapacity ? parseInt(maxCapacity) : undefined,
            currentServiceCount: currentServiceCount ? parseInt(currentServiceCount) : undefined,
            imageUrl,
        });
        res.json({ message: 'Profil berhasil diperbarui.', data });
    }
    catch (err) {
        res.status(400).json({ error: err.message });
    }
};
exports.updateProfile = updateProfile;
// MECHANIC MANAGEMENT
const getMechanics = async (req, res) => {
    try {
        const mechanics = await mitraService.getMechanics(req.user.mitraId);
        res.json({ data: mechanics });
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
};
exports.getMechanics = getMechanics;
const addMechanic = async (req, res) => {
    try {
        const { name, phone, password } = req.body;
        if (!name || !phone) {
            res.status(400).json({ error: 'Nama dan nomor HP mekanik wajib diisi.' });
            return;
        }
        const mechanic = await mitraService.addMechanic(req.user.mitraId, { name, phone, password });
        res.status(201).json({ message: 'Mekanik berhasil ditambahkan.', data: mechanic });
    }
    catch (err) {
        res.status(400).json({ error: err.message });
    }
};
exports.addMechanic = addMechanic;
const deleteMechanic = async (req, res) => {
    try {
        await mitraService.deleteMechanic(req.user.mitraId, req.params.id);
        res.json({ message: 'Mekanik berhasil dihapus.' });
    }
    catch (err) {
        res.status(400).json({ error: err.message });
    }
};
exports.deleteMechanic = deleteMechanic;
const assignMechanic = async (req, res) => {
    try {
        const { mechanicId } = req.body;
        const order = await mitraService.assignMechanicToOrder(req.user.mitraId, req.params.id, mechanicId);
        res.json({ message: 'Mekanik berhasil ditugaskan.', data: order });
    }
    catch (err) {
        res.status(400).json({ error: err.message });
    }
};
exports.assignMechanic = assignMechanic;
//# sourceMappingURL=mitra.controller.js.map