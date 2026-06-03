import { Request, Response } from 'express';
import * as mitraService from '../services/mitra.service';

// POST /api/v1/mitra/auth/login
export const login = async (req: Request, res: Response) => {
  try {
    const { phone, password } = req.body;
    if (!phone || !password) {
      res.status(400).json({ error: 'Nomor HP dan password wajib diisi.' });
      return;
    }

    const data = await mitraService.loginMitra(phone, password);
    res.json({ message: 'Login berhasil.', data });
  } catch (err: any) {
    res.status(401).json({ error: err.message });
  }
};

export const register = async (req: Request, res: Response) => {
  try {
    const { name, ownerName, phone, address, password } = req.body;
    const imageUrl = req.file ? `/uploads/${req.file.filename}` : undefined;

    if (!name || !ownerName || !phone || !address || !password) {
      res.status(400).json({ error: 'Semua field wajib diisi.' });
      return;
    }

    const data = await mitraService.registerMitra(name, ownerName, phone, address, password, imageUrl);
    res.status(201).json({ message: 'Registrasi bengkel berhasil. Menunggu persetujuan admin.', data });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
};

// GET /api/v1/mitra/jobs
export const getActiveJobs = async (req: Request, res: Response) => {
  try {
    const jobs = await mitraService.getActiveJobs(req.user!.mitraId!);
    res.json({ data: jobs });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
};

// GET /api/v1/mitra/jobs/history
export const getJobHistory = async (req: Request, res: Response) => {
  try {
    const jobs = await mitraService.getJobHistory(req.user!.mitraId!);
    res.json({ data: jobs });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
};

// GET /api/v1/mitra/jobs/:id
export const getJobDetail = async (req: Request, res: Response) => {
  try {
    const job = await mitraService.getJobDetail(req.params.id as string, req.user!.mitraId!);
    res.json({ data: job });
  } catch (err: any) {
    res.status(404).json({ error: err.message });
  }
};

// POST /api/v1/mitra/jobs/:id/add-items
export const addExtraItems = async (req: Request, res: Response) => {
  try {
    const { itemIds } = req.body;
    if (!itemIds?.length) {
      res.status(400).json({ error: 'Minimal 1 item harus dipilih.' });
      return;
    }
    const order = await mitraService.addExtraItems(req.params.id as string, req.user!.mitraId!, itemIds);
    res.json({
      message: 'Item tambahan berhasil diajukan. Menunggu persetujuan customer.',
      data: order,
    });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
};

// PATCH /api/v1/mitra/jobs/:id/diagnose
export const inputDiagnosis = async (req: Request, res: Response) => {
  try {
    const { diagnosis, inspectionNotes } = req.body;
    if (!diagnosis) {
      res.status(400).json({ error: 'Diagnosis wajib diisi.' });
      return;
    }
    const order = await mitraService.inputDiagnosis(req.params.id as string, req.user!.mitraId!, diagnosis, inspectionNotes);
    res.json({ message: 'Diagnosis berhasil disimpan.', data: order });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
};

export const confirmReceipt = async (req: Request, res: Response) => {
  try {
    const order = await mitraService.confirmUnitReceipt(req.user!.mitraId!, req.params.id as string);
    res.json({ message: 'Unit motor berhasil dikonfirmasi telah diterima bengkel.', data: order });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
};

// PATCH /api/v1/mitra/jobs/:id/status
export const updateJobStatus = async (req: Request, res: Response) => {
  try {
    const { status } = req.body;
    const order = await mitraService.updateMitraJobStatus(req.user!.mitraId!, req.params.id as string, status);
    res.json({ message: `Status job diubah ke ${status}.`, data: order });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
};

// PRODUCT MANAGEMENT
export const getProducts = async (req: Request, res: Response) => {
  try {
    const products = await mitraService.getMitraProducts(req.user!.mitraId!);
    res.json({ data: products });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
};

export const addProduct = async (req: Request, res: Response) => {
  try {
    const { name, type, price, description } = req.body;
    const imageUrl = req.file ? `/uploads/${req.file.filename}` : undefined;

    if (!name || !type || !price) {
      res.status(400).json({ error: 'Nama, tipe, dan harga wajib diisi.' });
      return;
    }

    const product = await mitraService.addMitraProduct(req.user!.mitraId!, {
      name,
      type,
      price: parseFloat(price),
      description,
      imageUrl,
    });

    res.status(201).json({ message: 'Produk berhasil ditambahkan.', data: product });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
};

export const deleteProduct = async (req: Request, res: Response) => {
  try {
    await mitraService.deleteMitraProduct(req.params.id as string, req.user!.mitraId!);
    res.json({ message: 'Produk berhasil dihapus.' });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
};

// PROFILE
export const getProfile = async (req: Request, res: Response) => {
  try {
    const profile = await mitraService.getMitraProfile(req.user!.mitraId!);
    res.json({ data: profile });
  } catch (err: any) {
    res.status(404).json({ error: err.message });
  }
};

export const updateProfile = async (req: Request, res: Response) => {
  try {
    const { name, address, latitude, longitude, maxCapacity, currentServiceCount } = req.body;
    const imageUrl = req.file ? `/uploads/${req.file.filename}` : undefined;

    const data = await mitraService.updateMitraProfile(req.user!.mitraId!, {
      name,
      address,
      latitude: latitude ? parseFloat(latitude) : undefined,
      longitude: longitude ? parseFloat(longitude) : undefined,
      maxCapacity: maxCapacity ? parseInt(maxCapacity) : undefined,
      currentServiceCount: currentServiceCount ? parseInt(currentServiceCount) : undefined,
      imageUrl,
    });

    res.json({ message: 'Profil berhasil diperbarui.', data });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
};

// MECHANIC MANAGEMENT
export const getMechanics = async (req: Request, res: Response) => {
  try {
    const mechanics = await mitraService.getMechanics(req.user!.mitraId!);
    res.json({ data: mechanics });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
};

export const addMechanic = async (req: Request, res: Response) => {
  try {
    const { name, phone, password } = req.body;
    if (!name || !phone) {
      res.status(400).json({ error: 'Nama dan nomor HP mekanik wajib diisi.' });
      return;
    }
    const mechanic = await mitraService.addMechanic(req.user!.mitraId!, { name, phone, password });
    res.status(201).json({ message: 'Mekanik berhasil ditambahkan.', data: mechanic });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
};

export const deleteMechanic = async (req: Request, res: Response) => {
  try {
    await mitraService.deleteMechanic(req.user!.mitraId!, req.params.id as string);
    res.json({ message: 'Mekanik berhasil dihapus.' });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
};

export const assignMechanic = async (req: Request, res: Response) => {
  try {
    const { mechanicId } = req.body;
    const order = await mitraService.assignMechanicToOrder(req.user!.mitraId!, req.params.id as string, mechanicId);
    res.json({ message: 'Mekanik berhasil ditugaskan.', data: order });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
};

