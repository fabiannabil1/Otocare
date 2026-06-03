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
exports.createDriver = exports.getAllDrivers = exports.updateMitra = exports.createMitra = exports.getAllMitra = exports.updateOrderStatus = exports.dispatchOrder = exports.getOrderDetail = exports.getAllOrders = exports.deleteMasterItem = exports.updateMasterItem = exports.createMasterItem = exports.getMasterData = exports.getDashboard = void 0;
const adminService = __importStar(require("../services/admin.service"));
// ========== DASHBOARD ==========
// GET /api/v1/admin/dashboard
const getDashboard = async (_req, res) => {
    try {
        const stats = await adminService.getDashboardStats();
        res.json({ data: stats });
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
};
exports.getDashboard = getDashboard;
// ========== MASTER DATA ==========
// GET /api/v1/admin/master-data
const getMasterData = async (_req, res) => {
    try {
        const items = await adminService.getAllMasterItems();
        res.json({ data: items });
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
};
exports.getMasterData = getMasterData;
// POST /api/v1/admin/master-data
const createMasterItem = async (req, res) => {
    try {
        const { name, type, price, description } = req.body;
        if (!name || !type || price == null) {
            res.status(400).json({ error: 'Nama, tipe, dan harga wajib diisi.' });
            return;
        }
        const item = await adminService.createMasterItem({ name, type, price, description });
        res.status(201).json({ message: 'Item berhasil ditambahkan.', data: item });
    }
    catch (err) {
        res.status(400).json({ error: err.message });
    }
};
exports.createMasterItem = createMasterItem;
// PUT /api/v1/admin/master-data/:id
const updateMasterItem = async (req, res) => {
    try {
        const item = await adminService.updateMasterItem(req.params.id, req.body);
        res.json({ message: 'Item berhasil diupdate.', data: item });
    }
    catch (err) {
        res.status(400).json({ error: err.message });
    }
};
exports.updateMasterItem = updateMasterItem;
// DELETE /api/v1/admin/master-data/:id
const deleteMasterItem = async (req, res) => {
    try {
        await adminService.deleteMasterItem(req.params.id);
        res.json({ message: 'Item berhasil dihapus.' });
    }
    catch (err) {
        res.status(400).json({ error: err.message });
    }
};
exports.deleteMasterItem = deleteMasterItem;
// ========== ORDER MANAGEMENT ==========
// GET /api/v1/admin/orders
const getAllOrders = async (req, res) => {
    try {
        const { status } = req.query;
        const orders = await adminService.getAllOrders(status);
        res.json({ data: orders });
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
};
exports.getAllOrders = getAllOrders;
// GET /api/v1/admin/orders/:id
const getOrderDetail = async (req, res) => {
    try {
        const order = await adminService.getOrderDetail(req.params.id);
        res.json({ data: order });
    }
    catch (err) {
        res.status(404).json({ error: err.message });
    }
};
exports.getOrderDetail = getOrderDetail;
// POST /api/v1/admin/orders/:id/dispatch
const dispatchOrder = async (req, res) => {
    try {
        const { driverId, mitraId } = req.body;
        if (!driverId || !mitraId) {
            res.status(400).json({ error: 'Driver dan Mitra wajib dipilih.' });
            return;
        }
        const order = await adminService.dispatchOrder(req.params.id, driverId, mitraId);
        res.json({ message: 'Order berhasil di-dispatch.', data: order });
    }
    catch (err) {
        res.status(400).json({ error: err.message });
    }
};
exports.dispatchOrder = dispatchOrder;
// PATCH /api/v1/admin/orders/:id/status
const updateOrderStatus = async (req, res) => {
    try {
        const { status } = req.body;
        const order = await adminService.updateOrderStatus(req.params.id, status);
        res.json({ message: `Status berhasil diubah ke ${status}.`, data: order });
    }
    catch (err) {
        res.status(400).json({ error: err.message });
    }
};
exports.updateOrderStatus = updateOrderStatus;
// ========== MITRA MANAGEMENT ==========
// GET /api/v1/admin/mitra
const getAllMitra = async (_req, res) => {
    try {
        const mitras = await adminService.getAllMitra();
        res.json({ data: mitras });
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
};
exports.getAllMitra = getAllMitra;
// POST /api/v1/admin/mitra
const createMitra = async (req, res) => {
    try {
        const { name, ownerName, phone, address, password } = req.body;
        if (!name || !ownerName || !phone || !address || !password) {
            res.status(400).json({ error: 'Semua field wajib diisi.' });
            return;
        }
        const mitra = await adminService.createMitra({ name, ownerName, phone, address, password });
        res.status(201).json({ message: 'Mitra berhasil ditambahkan.', data: mitra });
    }
    catch (err) {
        res.status(400).json({ error: err.message });
    }
};
exports.createMitra = createMitra;
// PUT /api/v1/admin/mitra/:id
const updateMitra = async (req, res) => {
    try {
        const mitra = await adminService.updateMitra(req.params.id, req.body);
        res.json({ message: 'Mitra berhasil diupdate.', data: mitra });
    }
    catch (err) {
        res.status(400).json({ error: err.message });
    }
};
exports.updateMitra = updateMitra;
// ========== DRIVER MANAGEMENT ==========
// GET /api/v1/admin/drivers
const getAllDrivers = async (_req, res) => {
    try {
        const drivers = await adminService.getAllDrivers();
        res.json({ data: drivers });
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
};
exports.getAllDrivers = getAllDrivers;
// POST /api/v1/admin/drivers
const createDriver = async (req, res) => {
    try {
        const { name, phone, password, address } = req.body;
        if (!name || !phone || !password) {
            res.status(400).json({ error: 'Nama, nomor HP, dan password wajib diisi.' });
            return;
        }
        const driver = await adminService.createDriver({ name, phone, password, address });
        res.status(201).json({ message: 'Driver berhasil ditambahkan.', data: driver });
    }
    catch (err) {
        res.status(400).json({ error: err.message });
    }
};
exports.createDriver = createDriver;
//# sourceMappingURL=admin.controller.js.map