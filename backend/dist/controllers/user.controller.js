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
exports.setDefaultAddress = exports.deleteAddress = exports.updateAddress = exports.addAddress = exports.getAddresses = exports.updateProfile = exports.getProfile = exports.driverUpdateStatus = exports.approveOrder = exports.getOrderDetail = exports.getMyOrders = exports.createOrder = exports.renameVehicle = exports.getMyVehicles = exports.registerVehicle = exports.getActiveMitra = exports.getServices = exports.login = exports.register = void 0;
const userService = __importStar(require("../services/user.service"));
// POST /api/v1/user/auth/register
const register = async (req, res) => {
    try {
        const { name, phone, password, address } = req.body;
        if (!name || !phone || !password) {
            res.status(400).json({ error: 'Nama, nomor HP, dan password wajib diisi.' });
            return;
        }
        const result = await userService.registerCustomer(name, phone, password, address);
        res.status(201).json({ message: 'Registrasi berhasil.', data: result });
    }
    catch (err) {
        res.status(400).json({ error: err.message });
    }
};
exports.register = register;
// POST /api/v1/user/auth/login
const login = async (req, res) => {
    try {
        const { phone, password } = req.body;
        if (!phone || !password) {
            res.status(400).json({ error: 'Nomor HP dan password wajib diisi.' });
            return;
        }
        const result = await userService.loginUser(phone, password);
        res.json({ message: 'Login berhasil.', data: result });
    }
    catch (err) {
        res.status(401).json({ error: err.message });
    }
};
exports.login = login;
// GET /api/v1/user/services
const getServices = async (req, res) => {
    try {
        const { mitraId } = req.query;
        const services = await userService.getServiceCatalog(mitraId);
        res.json({ data: services });
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
};
exports.getServices = getServices;
// GET /api/v1/user/mitra
const getActiveMitra = async (_req, res) => {
    try {
        const mitra = await userService.getActiveMitra();
        res.json({ data: mitra });
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
};
exports.getActiveMitra = getActiveMitra;
// POST /api/v1/user/vehicles
const registerVehicle = async (req, res) => {
    try {
        const { plateNumber, brand, model, nickname } = req.body;
        if (!plateNumber || !brand) {
            res.status(400).json({ error: 'Plat nomor dan merk kendaraan wajib diisi.' });
            return;
        }
        const vehicle = await userService.registerVehicle(req.user.id, plateNumber, brand, model, nickname);
        res.status(201).json({ message: 'Kendaraan berhasil didaftarkan.', data: vehicle });
    }
    catch (err) {
        res.status(400).json({ error: err.message });
    }
};
exports.registerVehicle = registerVehicle;
// GET /api/v1/user/vehicles
const getMyVehicles = async (req, res) => {
    try {
        const vehicles = await userService.getMyVehicles(req.user.id);
        res.json({ data: vehicles });
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
};
exports.getMyVehicles = getMyVehicles;
// PATCH /api/v1/user/vehicles/:vehicleId/nickname
const renameVehicle = async (req, res) => {
    try {
        const { nickname } = req.body;
        if (!nickname || !nickname.trim()) {
            res.status(400).json({ error: 'Nama panggilan kendaraan wajib diisi.' });
            return;
        }
        const vehicle = await userService.renameVehicle(req.user.id, req.params.vehicleId, nickname);
        res.json({ message: 'Nama kendaraan berhasil diubah.', data: vehicle });
    }
    catch (err) {
        res.status(400).json({ error: err.message });
    }
};
exports.renameVehicle = renameVehicle;
// POST /api/v1/user/orders
const createOrder = async (req, res) => {
    try {
        const customerId = req.user.id;
        const { mitraId, vehicleId, complaint, pickupSchedule, address, latitude, longitude, serviceType, serviceIds } = req.body;
        if (!mitraId || !vehicleId || !complaint || !address || !serviceIds?.length) {
            res.status(400).json({ error: 'Bengkel tujuan, kendaraan, keluhan, alamat, dan minimal 1 layanan wajib diisi.' });
            return;
        }
        const order = await userService.createOrder(customerId, {
            mitraId, vehicleId, complaint, pickupSchedule, address, latitude, longitude,
            serviceType: serviceType || 'PICKUP_DELIVERY',
            serviceIds,
        });
        res.status(201).json({ message: 'Order berhasil dibuat.', data: order });
    }
    catch (err) {
        res.status(400).json({ error: err.message });
    }
};
exports.createOrder = createOrder;
// GET /api/v1/user/orders
const getMyOrders = async (req, res) => {
    try {
        const orders = await userService.getMyOrders(req.user.id, req.user.role);
        res.json({ data: orders });
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
};
exports.getMyOrders = getMyOrders;
// GET /api/v1/user/orders/:id
const getOrderDetail = async (req, res) => {
    try {
        const order = await userService.getOrderDetail(req.params.id, req.user.id, req.user.role);
        res.json({ data: order });
    }
    catch (err) {
        res.status(404).json({ error: err.message });
    }
};
exports.getOrderDetail = getOrderDetail;
// POST /api/v1/user/orders/:id/approve
const approveOrder = async (req, res) => {
    try {
        const { approve } = req.body; // true = setuju, false = tolak
        if (typeof approve !== 'boolean') {
            res.status(400).json({ error: 'Field "approve" (boolean) wajib diisi.' });
            return;
        }
        const order = await userService.approveAdditionalItems(req.params.id, req.user.id, approve);
        res.json({
            message: approve ? 'Item tambahan disetujui.' : 'Item tambahan ditolak.',
            data: order,
        });
    }
    catch (err) {
        res.status(400).json({ error: err.message });
    }
};
exports.approveOrder = approveOrder;
const driverUpdateStatus = async (req, res) => {
    try {
        const { status } = req.body;
        const order = await userService.driverUpdateOrderStatus(req.params.id, req.user.id, status);
        res.json({ message: 'Status berhasil diperbarui oleh Driver.', data: order });
    }
    catch (err) {
        res.status(400).json({ error: err.message });
    }
};
exports.driverUpdateStatus = driverUpdateStatus;
// PROFILE
const getProfile = async (req, res) => {
    try {
        const profile = await userService.getProfile(req.user.id);
        res.json({ data: profile });
    }
    catch (err) {
        res.status(404).json({ error: err.message });
    }
};
exports.getProfile = getProfile;
const updateProfile = async (req, res) => {
    try {
        const { name, phone, address } = req.body;
        const profile = await userService.updateProfile(req.user.id, { name, phone, address });
        res.json({ message: 'Profil berhasil diperbarui.', data: profile });
    }
    catch (err) {
        res.status(400).json({ error: err.message });
    }
};
exports.updateProfile = updateProfile;
// ========== ADDRESS MANAGEMENT ==========
const getAddresses = async (req, res) => {
    try {
        const addresses = await userService.getAddresses(req.user.id);
        res.json({ data: addresses });
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
};
exports.getAddresses = getAddresses;
const addAddress = async (req, res) => {
    try {
        const { label, address, latitude, longitude, isDefault } = req.body;
        if (!label || !address) {
            res.status(400).json({ error: 'Label dan alamat wajib diisi.' });
            return;
        }
        const result = await userService.addAddress(req.user.id, { label, address, latitude, longitude, isDefault });
        res.status(201).json({ message: 'Alamat berhasil ditambahkan.', data: result });
    }
    catch (err) {
        res.status(400).json({ error: err.message });
    }
};
exports.addAddress = addAddress;
const updateAddress = async (req, res) => {
    try {
        const { label, address, latitude, longitude } = req.body;
        const result = await userService.updateAddress(req.user.id, req.params.addressId, { label, address, latitude, longitude });
        res.json({ message: 'Alamat berhasil diperbarui.', data: result });
    }
    catch (err) {
        res.status(400).json({ error: err.message });
    }
};
exports.updateAddress = updateAddress;
const deleteAddress = async (req, res) => {
    try {
        const result = await userService.deleteAddress(req.user.id, req.params.addressId);
        res.json(result);
    }
    catch (err) {
        res.status(400).json({ error: err.message });
    }
};
exports.deleteAddress = deleteAddress;
const setDefaultAddress = async (req, res) => {
    try {
        const result = await userService.setDefaultAddress(req.user.id, req.params.addressId);
        res.json({ message: 'Alamat default berhasil diubah.', data: result });
    }
    catch (err) {
        res.status(400).json({ error: err.message });
    }
};
exports.setDefaultAddress = setDefaultAddress;
//# sourceMappingURL=user.controller.js.map