import { Request, Response } from 'express';
import * as userService from '../services/user.service';
import * as approvalService from '../services/approval.service';
import * as photoService from '../services/photo.service';

// POST /api/v1/user/auth/register
export const register = async (req: Request, res: Response) => {
  try {
    const { name, phone, password, address } = req.body;
    if (!name || !phone || !password) {
      res.status(400).json({ error: 'Nama, nomor HP, dan password wajib diisi.' });
      return;
    }
    const result = await userService.registerCustomer(name, phone, password, address);
    res.status(201).json({ message: 'Registrasi berhasil.', data: result });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
};

// POST /api/v1/user/auth/login
export const login = async (req: Request, res: Response) => {
  try {
    const { phone, password } = req.body;
    if (!phone || !password) {
      res.status(400).json({ error: 'Nomor HP dan password wajib diisi.' });
      return;
    }
    const result = await userService.loginUser(phone, password);
    res.json({ message: 'Login berhasil.', data: result });
  } catch (err: any) {
    res.status(401).json({ error: err.message });
  }
};

// GET /api/v1/user/services
export const getServices = async (req: Request, res: Response) => {
  try {
    const { mitraId } = req.query;
    const services = await userService.getServiceCatalog(mitraId as string);
    res.json({ data: services });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
};

// GET /api/v1/user/mitra
export const getActiveMitra = async (_req: Request, res: Response) => {
  try {
    const mitra = await userService.getActiveMitra();
    res.json({ data: mitra });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
};

// POST /api/v1/user/vehicles
export const registerVehicle = async (req: Request, res: Response) => {
  try {
    const { plateNumber, brand, model, nickname } = req.body;
    if (!plateNumber || !brand) {
      res.status(400).json({ error: 'Plat nomor dan merk kendaraan wajib diisi.' });
      return;
    }
    const vehicle = await userService.registerVehicle(req.user!.id, plateNumber, brand, model, nickname);
    res.status(201).json({ message: 'Kendaraan berhasil didaftarkan.', data: vehicle });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
};

// GET /api/v1/user/vehicles
export const getMyVehicles = async (req: Request, res: Response) => {
  try {
    console.log(`[VEHICLES] GET /vehicles — userId: ${req.user!.id}, role: ${req.user!.role}`);
    const vehicles = await userService.getMyVehicles(req.user!.id);
    console.log(`[VEHICLES] Returning ${vehicles.length} vehicle(s) for user ${req.user!.id}`);
    res.json({ data: vehicles });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
};

// PATCH /api/v1/user/vehicles/:vehicleId/nickname
export const renameVehicle = async (req: Request, res: Response) => {
  try {
    const { nickname } = req.body;
    if (!nickname || !nickname.trim()) {
      res.status(400).json({ error: 'Nama panggilan kendaraan wajib diisi.' });
      return;
    }
    const vehicle = await userService.renameVehicle(req.user!.id, req.params.vehicleId as string, nickname);
    res.json({ message: 'Nama kendaraan berhasil diubah.', data: vehicle });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
};

// POST /api/v1/user/orders
export const createOrder = async (req: Request, res: Response) => {
  try {
    const customerId = req.user!.id;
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
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
};

// GET /api/v1/user/orders
export const getMyOrders = async (req: Request, res: Response) => {
  try {
    const orders = await userService.getMyOrders(req.user!.id, req.user!.role);
    res.json({ data: orders });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
};

// GET /api/v1/user/orders/:id
export const getOrderDetail = async (req: Request, res: Response) => {
  try {
    const order = await userService.getOrderDetail(req.params.id as string, req.user!.id, req.user!.role);
    res.json({ data: order });
  } catch (err: any) {
    res.status(404).json({ error: err.message });
  }
};

// POST /api/v1/user/orders/:id/approve
export const approveOrder = async (req: Request, res: Response) => {
  try {
    const { approve } = req.body; // true = setuju, false = tolak
    if (typeof approve !== 'boolean') {
      res.status(400).json({ error: 'Field "approve" (boolean) wajib diisi.' });
      return;
    }
    const order = await userService.approveAdditionalItems(req.params.id as string, req.user!.id, approve);
    res.json({
      message: approve ? 'Item tambahan disetujui.' : 'Item tambahan ditolak.',
      data: order,
    });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
};

export const driverUpdateStatus = async (req: Request, res: Response) => {
  try {
    const { status } = req.body;
    const order = await userService.driverUpdateOrderStatus(req.params.id as string, req.user!.id, status);
    res.json({ message: 'Status berhasil diperbarui oleh Driver.', data: order });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
};

// PROFILE
export const getProfile = async (req: Request, res: Response) => {
  try {
    const profile = await userService.getProfile(req.user!.id);
    res.json({ data: profile });
  } catch (err: any) {
    res.status(404).json({ error: err.message });
  }
};

export const updateProfile = async (req: Request, res: Response) => {
  try {
    const { name, phone, address, imageUrl } = req.body;
    const profile = await userService.updateProfile(req.user!.id, { name, phone, address, imageUrl });
    res.json({ message: 'Profil berhasil diperbarui.', data: profile });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
};

export const uploadProfilePhoto = async (req: Request, res: Response) => {
  try {
    if (!req.file) {
      res.status(400).json({ error: 'File foto tidak ditemukan.' });
      return;
    }
    const imageUrl = '/uploads/' + req.file.filename;
    await userService.updateProfile(req.user!.id, { imageUrl });
    res.json({ message: 'Foto profil berhasil diupload.', data: { imageUrl } });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
};

// ========== ADDRESS MANAGEMENT ==========

export const getAddresses = async (req: Request, res: Response) => {
  try {
    const addresses = await userService.getAddresses(req.user!.id);
    res.json({ data: addresses });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
};

export const addAddress = async (req: Request, res: Response) => {
  try {
    const { label, address, latitude, longitude, isDefault } = req.body;
    if (!label || !address) {
      res.status(400).json({ error: 'Label dan alamat wajib diisi.' });
      return;
    }
    const result = await userService.addAddress(req.user!.id, { label, address, latitude, longitude, isDefault });
    res.status(201).json({ message: 'Alamat berhasil ditambahkan.', data: result });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
};

export const updateAddress = async (req: Request, res: Response) => {
  try {
    const { label, address, latitude, longitude } = req.body;
    const result = await userService.updateAddress(req.user!.id, req.params.addressId as string, { label, address, latitude, longitude });
    res.json({ message: 'Alamat berhasil diperbarui.', data: result });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
};

export const deleteAddress = async (req: Request, res: Response) => {
  try {
    const result = await userService.deleteAddress(req.user!.id, req.params.addressId as string);
    res.json(result);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
};

export const setDefaultAddress = async (req: Request, res: Response) => {
  try {
    const result = await userService.setDefaultAddress(req.user!.id, req.params.addressId as string);
    res.json({ message: 'Alamat default berhasil diubah.', data: result });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
};

// ========== PHASE 2: APPROVAL & PHOTO (Customer) ==========

// PUT /api/v1/user/orders/:orderId/approvals/:approvalId/respond
export const respondApproval = async (req: Request, res: Response) => {
  try {
    const { status, customerNote } = req.body;
    if (!status || !['APPROVED', 'REJECTED'].includes(status)) {
      res.status(400).json({ error: 'Status harus APPROVED atau REJECTED.' });
      return;
    }
    const approval = await approvalService.respondToApproval(
      req.user!.id,
      req.params.approvalId as string,
      { status, customerNote }
    );
    res.json({
      message: status === 'APPROVED' ? 'Item tambahan disetujui.' : 'Item tambahan ditolak.',
      data: approval,
    });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
};

// GET /api/v1/user/orders/:orderId/approvals
export const getOrderApprovals = async (req: Request, res: Response) => {
  try {
    const approvals = await approvalService.getOrderApprovals(req.params.orderId as string);
    res.json({ data: approvals });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
};

// GET /api/v1/user/orders/:orderId/photos
export const getOrderPhotos = async (req: Request, res: Response) => {
  try {
    const { type } = req.query;
    let photos;
    if (type) {
      photos = await photoService.getOrderPhotosByType(req.params.orderId as string, type as any);
    } else {
      photos = await photoService.getOrderPhotos(req.params.orderId as string);
    }
    res.json({ data: photos });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
};
