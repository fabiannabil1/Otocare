import { Request, Response } from 'express';
import * as notificationService from '../services/notification.service';

// GET /notifications (?unreadOnly=true optional)
export const getNotifications = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.userId;
    const unreadOnly = req.query.unreadOnly === 'true';
    const notifications = await notificationService.getUserNotifications(userId, unreadOnly);
    res.json({ data: notifications });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
};

// PUT /notifications/:id/read
export const markAsRead = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.userId;
    const notification = await notificationService.markAsRead(userId, req.params.id as string);
    res.json({ message: 'Notifikasi ditandai telah dibaca.', data: notification });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
};

// PUT /notifications/read-all
export const markAllAsRead = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.userId;
    await notificationService.markAllAsRead(userId);
    res.json({ message: 'Semua notifikasi ditandai telah dibaca.' });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
};

// GET /notifications/unread-count
export const getUnreadCount = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.userId;
    const count = await notificationService.getUnreadCount(userId);
    res.json({ data: { unreadCount: count } });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
};
