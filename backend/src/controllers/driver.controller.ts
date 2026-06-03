import { Request, Response } from 'express';
import * as driverService from '../services/driver.service';

// GET /api/v1/driver/profile
export const getProfile = async (req: Request, res: Response) => {
  try {
    const profile = await driverService.getDriverProfile(req.user!.id);
    res.json({ data: profile });
  } catch (err: any) {
    res.status(404).json({ error: err.message });
  }
};

// PUT /api/v1/driver/status
export const updateStatus = async (req: Request, res: Response) => {
  try {
    const { status } = req.body;
    if (!status) {
      res.status(400).json({ error: 'Status wajib diisi (AVAILABLE, BUSY, OFFLINE).' });
      return;
    }
    const result = await driverService.updateDriverStatus(req.user!.id, status);
    res.json({ message: 'Status berhasil diperbarui.', data: result });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
};

// GET /api/v1/driver/orders
export const getOrders = async (req: Request, res: Response) => {
  try {
    const orders = await driverService.getDriverOrders(req.user!.id);
    res.json({ data: orders });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
};

// GET /api/v1/driver/orders/active
export const getActiveOrder = async (req: Request, res: Response) => {
  try {
    const order = await driverService.getDriverActiveOrder(req.user!.id);
    res.json({ data: order });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
};

// PUT /api/v1/driver/orders/:id/accept-pickup
export const acceptPickup = async (req: Request, res: Response) => {
  try {
    const order = await driverService.acceptPickupOrder(req.user!.id, req.params.id as string);
    res.json({ message: 'Pickup job diterima. Driver siap menjemput motor.', data: order });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
};

// POST /api/v1/driver/orders/:id/pickup-photo
export const confirmPickup = async (req: Request, res: Response) => {
  try {
    if (!req.file) {
      res.status(400).json({ error: 'File foto pickup wajib diupload.' });
      return;
    }
    const photoUrl = '/uploads/' + req.file.filename;
    const { notes } = req.body;
    const order = await driverService.confirmPickup(req.user!.id, req.params.id as string, photoUrl, notes);
    res.json({ message: 'Pickup berhasil dikonfirmasi. Motor dalam perjalanan ke bengkel.', data: order });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
};

// PUT /api/v1/driver/orders/:id/arrived-workshop
export const confirmDeliveredToWorkshop = async (req: Request, res: Response) => {
  try {
    const order = await driverService.confirmDeliveredToWorkshop(req.user!.id, req.params.id as string);
    res.json({ message: 'Motor telah sampai di bengkel.', data: order });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
};

// PUT /api/v1/driver/orders/:id/accept-delivery
export const acceptDelivery = async (req: Request, res: Response) => {
  try {
    const order = await driverService.acceptDeliveryOrder(req.user!.id, req.params.id as string);
    res.json({ message: 'Delivery job diterima. Driver siap mengantar motor ke customer.', data: order });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
};

// POST /api/v1/driver/orders/:id/delivery-photo
export const confirmDeliveredToCustomer = async (req: Request, res: Response) => {
  try {
    if (!req.file) {
      res.status(400).json({ error: 'File foto delivery wajib diupload.' });
      return;
    }
    const photoUrl = '/uploads/' + req.file.filename;
    const { notes } = req.body;
    const order = await driverService.confirmDeliveredToCustomer(
      req.user!.id,
      req.params.id as string,
      photoUrl,
      notes
    );
    res.json({ message: 'Motor berhasil diantar ke customer.', data: order });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
};

// GET /api/v1/driver/history
export const getHistory = async (req: Request, res: Response) => {
  try {
    const history = await driverService.getDriverHistory(req.user!.id);
    res.json({ data: history });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
};
