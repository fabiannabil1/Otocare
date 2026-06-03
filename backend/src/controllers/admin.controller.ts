import { Request, Response } from 'express';
import * as adminService from '../services/admin.service';

// ========== DASHBOARD ==========

// GET /api/v1/admin/dashboard
export const getDashboard = async (_req: Request, res: Response) => {
  try {
    const stats = await adminService.getDashboardStats();
    res.json({ data: stats });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
};

// ========== MASTER DATA ==========

// GET /api/v1/admin/master-data
export const getMasterData = async (_req: Request, res: Response) => {
  try {
    const items = await adminService.getAllMasterItems();
    res.json({ data: items });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
};

// POST /api/v1/admin/master-data
export const createMasterItem = async (req: Request, res: Response) => {
  try {
    const { name, type, price, description } = req.body;
    if (!name || !type || price == null) {
      res.status(400).json({ error: 'Nama, tipe, dan harga wajib diisi.' });
      return;
    }
    const item = await adminService.createMasterItem({ name, type, price, description });
    res.status(201).json({ message: 'Item berhasil ditambahkan.', data: item });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
};

// PUT /api/v1/admin/master-data/:id
export const updateMasterItem = async (req: Request, res: Response) => {
  try {
    const item = await adminService.updateMasterItem(req.params.id as string, req.body);
    res.json({ message: 'Item berhasil diupdate.', data: item });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
};

// DELETE /api/v1/admin/master-data/:id
export const deleteMasterItem = async (req: Request, res: Response) => {
  try {
    await adminService.deleteMasterItem(req.params.id as string);
    res.json({ message: 'Item berhasil dihapus.' });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
};

// ========== ORDER MANAGEMENT ==========

// GET /api/v1/admin/orders
export const getAllOrders = async (req: Request, res: Response) => {
  try {
    const { status } = req.query;
    const orders = await adminService.getAllOrders(status as string);
    res.json({ data: orders });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
};

// GET /api/v1/admin/orders/:id
export const getOrderDetail = async (req: Request, res: Response) => {
  try {
    const order = await adminService.getOrderDetail(req.params.id as string);
    res.json({ data: order });
  } catch (err: any) {
    res.status(404).json({ error: err.message });
  }
};

// POST /api/v1/admin/orders/:id/dispatch
export const dispatchOrder = async (req: Request, res: Response) => {
  try {
    const { driverId, mitraId } = req.body;
    if (!driverId || !mitraId) {
      res.status(400).json({ error: 'Driver dan Mitra wajib dipilih.' });
      return;
    }
    const order = await adminService.dispatchOrder(req.params.id as string, driverId, mitraId);
    res.json({ message: 'Order berhasil di-dispatch.', data: order });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
};

// PATCH /api/v1/admin/orders/:id/status
export const updateOrderStatus = async (req: Request, res: Response) => {
  try {
    const { status } = req.body;
    const order = await adminService.updateOrderStatus(req.params.id as string, status);
    res.json({ message: `Status berhasil diubah ke ${status}.`, data: order });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
};

// ========== MITRA MANAGEMENT ==========

// GET /api/v1/admin/mitra
export const getAllMitra = async (_req: Request, res: Response) => {
  try {
    const mitras = await adminService.getAllMitra();
    res.json({ data: mitras });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
};

// POST /api/v1/admin/mitra
export const createMitra = async (req: Request, res: Response) => {
  try {
    const { name, ownerName, phone, address, password } = req.body;
    if (!name || !ownerName || !phone || !address || !password) {
      res.status(400).json({ error: 'Semua field wajib diisi.' });
      return;
    }
    const mitra = await adminService.createMitra({ name, ownerName, phone, address, password });
    res.status(201).json({ message: 'Mitra berhasil ditambahkan.', data: mitra });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
};

// PUT /api/v1/admin/mitra/:id
export const updateMitra = async (req: Request, res: Response) => {
  try {
    const mitra = await adminService.updateMitra(req.params.id as string, req.body);
    res.json({ message: 'Mitra berhasil diupdate.', data: mitra });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
};

// ========== DRIVER MANAGEMENT ==========

// GET /api/v1/admin/drivers
export const getAllDrivers = async (_req: Request, res: Response) => {
  try {
    const drivers = await adminService.getAllDrivers();
    res.json({ data: drivers });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
};

// POST /api/v1/admin/drivers
export const createDriver = async (req: Request, res: Response) => {
  try {
    const { name, phone, password, address } = req.body;
    if (!name || !phone || !password) {
      res.status(400).json({ error: 'Nama, nomor HP, dan password wajib diisi.' });
      return;
    }
    const driver = await adminService.createDriver({ name, phone, password, address });
    res.status(201).json({ message: 'Driver berhasil ditambahkan.', data: driver });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
};

// ========== MITRA DRIVER MANAGEMENT ==========

// GET /api/v1/admin/mitra/:mitraId/drivers
export const getMitraDrivers = async (req: Request, res: Response) => {
  try {
    const drivers = await adminService.getMitraDrivers(req.params.mitraId as string);
    res.json({ data: drivers });
  } catch (err: any) {
    res.status(404).json({ error: err.message });
  }
};

// POST /api/v1/admin/mitra/:mitraId/drivers
export const addDriverToMitra = async (req: Request, res: Response) => {
  try {
    const { name, phone, password, address } = req.body;
    if (!name || !phone || !password) {
      res.status(400).json({ error: 'Nama, nomor HP, dan password wajib diisi.' });
      return;
    }
    const driver = await adminService.addDriverToMitra(req.params.mitraId as string, { name, phone, password, address });
    res.status(201).json({ message: 'Driver berhasil ditambahkan ke mitra.', data: driver });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
};

// DELETE /api/v1/admin/mitra/:mitraId/drivers/:driverId
export const removeDriverFromMitra = async (req: Request, res: Response) => {
  try {
    await adminService.removeDriverFromMitra(req.params.mitraId as string, req.params.driverId as string);
    res.json({ message: 'Driver berhasil dihapus dari mitra.' });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
};

// ========== MITRA MECHANIC MANAGEMENT ==========

// GET /api/v1/admin/mitra/:mitraId/mechanics
export const getMitraMechanics = async (req: Request, res: Response) => {
  try {
    const mechanics = await adminService.getMitraMechanics(req.params.mitraId as string);
    res.json({ data: mechanics });
  } catch (err: any) {
    res.status(404).json({ error: err.message });
  }
};

// POST /api/v1/admin/mitra/:mitraId/mechanics
export const addMechanicToMitra = async (req: Request, res: Response) => {
  try {
    const { name, phone, password, address } = req.body;
    if (!name || !phone || !password) {
      res.status(400).json({ error: 'Nama, nomor HP, dan password wajib diisi.' });
      return;
    }
    const mechanic = await adminService.addMechanicToMitra(req.params.mitraId as string, { name, phone, password, address });
    res.status(201).json({ message: 'Mekanik berhasil ditambahkan ke mitra.', data: mechanic });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
};

// PUT /api/v1/admin/mitra/:mitraId/mechanics/:mechanicId
export const updateMechanicStatus = async (req: Request, res: Response) => {
  try {
    const mechanic = await adminService.updateMechanicStatus(req.params.mitraId as string, req.params.mechanicId as string, req.body);
    res.json({ message: 'Data mekanik berhasil diupdate.', data: mechanic });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
};
