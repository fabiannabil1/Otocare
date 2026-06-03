import { Router } from 'express';
import * as notificationCtrl from '../controllers/notification.controller';
import { authenticate } from '../middlewares/auth';

const router = Router();

// All notification routes require authentication (any role)
router.get('/notifications', authenticate, notificationCtrl.getNotifications);
router.get('/notifications/unread-count', authenticate, notificationCtrl.getUnreadCount);
router.put('/notifications/read-all', authenticate, notificationCtrl.markAllAsRead);
router.put('/notifications/:id/read', authenticate, notificationCtrl.markAsRead);

export default router;
