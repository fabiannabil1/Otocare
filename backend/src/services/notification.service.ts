import prisma from '../lib/prisma';
import { NotificationType, OrderStatus } from '@prisma/client';

// ========== CORE NOTIFICATION CRUD ==========

interface CreateNotificationData {
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  orderId?: string;
}

export const createNotification = async (data: CreateNotificationData) => {
  return prisma.notification.create({
    data: {
      userId: data.userId,
      type: data.type,
      title: data.title,
      message: data.message,
      orderId: data.orderId,
    },
  });
};

export const getUserNotifications = async (userId: string, unreadOnly?: boolean) => {
  const where: any = { userId };
  if (unreadOnly) {
    where.isRead = false;
  }
  return prisma.notification.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    include: {
      order: {
        select: { id: true, ticketId: true, status: true },
      },
    },
  });
};

export const markAsRead = async (userId: string, notificationId: string) => {
  const notification = await prisma.notification.findFirst({
    where: { id: notificationId, userId },
  });
  if (!notification) throw new Error('Notifikasi tidak ditemukan.');

  return prisma.notification.update({
    where: { id: notificationId },
    data: { isRead: true },
  });
};

export const markAllAsRead = async (userId: string) => {
  return prisma.notification.updateMany({
    where: { userId, isRead: false },
    data: { isRead: true },
  });
};

export const getUnreadCount = async (userId: string) => {
  return prisma.notification.count({
    where: { userId, isRead: false },
  });
};

// ========== STATUS → NOTIFICATION TYPE MAPPING ==========

interface StatusMapping {
  type: NotificationType;
  title: string;
  message: string;
  recipients: ('customer' | 'mitra' | 'driver')[];
}

const STATUS_NOTIFICATION_MAP: Partial<Record<OrderStatus, StatusMapping>> = {
  PENDING: {
    type: 'ORDER_CREATED' as NotificationType,
    title: 'Pesanan Baru',
    message: 'Anda menerima pesanan servis baru. Segera konfirmasi pesanan.',
    recipients: ['mitra'],
  },
  CONFIRMED: {
    type: 'ORDER_CONFIRMED' as NotificationType,
    title: 'Pesanan Dikonfirmasi',
    message: 'Pesanan Anda telah dikonfirmasi oleh bengkel.',
    recipients: ['customer'],
  },
  DRIVER_ASSIGNED: {
    type: 'PICKUP_ASSIGNED' as NotificationType,
    title: 'Driver Telah Ditugaskan',
    message: 'Driver telah ditugaskan untuk menjemput motor Anda.',
    recipients: ['customer'],
  },
  PICKUP_READY: {
    type: 'PICKUP_ASSIGNED' as NotificationType,
    title: 'Driver Dalam Perjalanan',
    message: 'Driver sedang dalam perjalanan menuju lokasi Anda untuk menjemput motor.',
    recipients: ['customer'],
  },
  ARRIVED_AT_PICKUP: {
    type: 'PICKUP_ASSIGNED' as NotificationType,
    title: 'Driver Tiba di Lokasi',
    message: 'Driver telah tiba di lokasi penjemputan.',
    recipients: ['customer'],
  },
  IN_TRANSIT_TO_WORKSHOP: {
    type: 'PICKUP_ASSIGNED' as NotificationType,
    title: 'Motor Dalam Perjalanan ke Bengkel',
    message: 'Motor sedang dalam perjalanan menuju bengkel.',
    recipients: ['mitra'],
  },
  AT_MITRA: {
    type: 'MOTOR_RECEIVED' as NotificationType,
    title: 'Motor Tiba di Bengkel',
    message: 'Motor telah tiba di bengkel. Segera konfirmasi penerimaan.',
    recipients: ['mitra'],
  },
  RECEIVED_AT_WORKSHOP: {
    type: 'MOTOR_RECEIVED' as NotificationType,
    title: 'Motor Diterima Bengkel',
    message: 'Motor Anda telah diterima di bengkel untuk diperiksa.',
    recipients: ['customer'],
  },
  RECEIVED_BY_MITRA: {
    type: 'MOTOR_RECEIVED' as NotificationType,
    title: 'Motor Dikonfirmasi Diterima',
    message: 'Bengkel telah mengonfirmasi penerimaan motor Anda.',
    recipients: ['customer'],
  },
  INSPECTING: {
    type: 'INSPECTION_COMPLETE' as NotificationType,
    title: 'Inspeksi Sedang Berjalan',
    message: 'Mekanik sedang melakukan inspeksi pada motor Anda.',
    recipients: ['customer'],
  },
  WAITING_APPROVAL: {
    type: 'APPROVAL_REQUESTED' as NotificationType,
    title: 'Persetujuan Diperlukan',
    message: 'Terdapat item servis tambahan yang memerlukan persetujuan Anda.',
    recipients: ['customer'],
  },
  AWAITING_APPROVAL: {
    type: 'APPROVAL_REQUESTED' as NotificationType,
    title: 'Persetujuan Diperlukan',
    message: 'Terdapat item servis tambahan yang memerlukan persetujuan Anda.',
    recipients: ['customer'],
  },
  IN_PROGRESS: {
    type: 'JOB_ASSIGNED' as NotificationType,
    title: 'Servis Sedang Dikerjakan',
    message: 'Motor Anda sedang dikerjakan oleh mekanik bengkel.',
    recipients: ['customer'],
  },
  COMPLETED: {
    type: 'SERVICE_COMPLETED' as NotificationType,
    title: 'Servis Selesai',
    message: 'Servis motor Anda telah selesai dikerjakan.',
    recipients: ['customer'],
  },
  READY_FOR_PICKUP: {
    type: 'SERVICE_COMPLETED' as NotificationType,
    title: 'Motor Siap Diambil',
    message: 'Motor Anda sudah siap untuk diambil atau diantar.',
    recipients: ['customer'],
  },
  DELIVERING: {
    type: 'DELIVERY_ASSIGNED' as NotificationType,
    title: 'Motor Sedang Diantar',
    message: 'Motor Anda sedang dalam perjalanan menuju lokasi Anda.',
    recipients: ['customer'],
  },
  IN_DELIVERY: {
    type: 'DELIVERY_ASSIGNED' as NotificationType,
    title: 'Motor Sedang Diantar',
    message: 'Motor Anda sedang dalam perjalanan menuju lokasi Anda.',
    recipients: ['customer'],
  },
  DELIVERED: {
    type: 'MOTOR_DELIVERED' as NotificationType,
    title: 'Motor Telah Diantar',
    message: 'Motor Anda telah diantar. Terima kasih telah menggunakan OtoCare!',
    recipients: ['customer'],
  },
  FINISHED: {
    type: 'MOTOR_DELIVERED' as NotificationType,
    title: 'Servis Selesai',
    message: 'Seluruh proses servis telah selesai. Terima kasih telah menggunakan OtoCare!',
    recipients: ['customer'],
  },
};

// ========== HIGH-LEVEL NOTIFICATION TRIGGERS ==========

/**
 * THE KEY FUNCTION: Automatically determines notification type, title, message,
 * and recipients based on order status change, then creates notifications
 * for all relevant parties.
 */
export const notifyOrderStatusChange = async (orderId: string, newStatus: OrderStatus) => {
  const mapping = STATUS_NOTIFICATION_MAP[newStatus];
  if (!mapping) return; // No notification for this status (e.g. CANCELLED)

  // Fetch the order with all recipient information
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    select: {
      id: true,
      ticketId: true,
      customerId: true,
      mitraId: true,
      driverId: true,
      mitra: { select: { userId: true } },
    },
  });

  if (!order) throw new Error(`Order ${orderId} tidak ditemukan.`);

  const notifications: Promise<any>[] = [];

  for (const recipient of mapping.recipients) {
    let userId: string | null = null;

    switch (recipient) {
      case 'customer':
        userId = order.customerId;
        break;
      case 'mitra':
        // Mitra's userId is on the Mitra profile
        userId = order.mitra?.userId ?? null;
        break;
      case 'driver':
        userId = order.driverId;
        break;
    }

    if (!userId) continue;

    // Customize message with ticketId
    const message = `${mapping.message} [${order.ticketId}]`;

    notifications.push(
      createNotification({
        userId,
        type: mapping.type,
        title: mapping.title,
        message,
        orderId: order.id,
      })
    );
  }

  return Promise.all(notifications);
};

/**
 * Notify customer about a new approval request from the mitra.
 */
export const notifyApprovalCreated = async (orderId: string, approvalTitle: string) => {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    select: { id: true, ticketId: true, customerId: true },
  });

  if (!order) throw new Error(`Order ${orderId} tidak ditemukan.`);

  return createNotification({
    userId: order.customerId,
    type: 'APPROVAL_REQUESTED' as NotificationType,
    title: 'Persetujuan Diperlukan',
    message: `Bengkel mengajukan "${approvalTitle}" pada order ${order.ticketId}. Mohon segera ditinjau.`,
    orderId: order.id,
  });
};

/**
 * Notify mitra about customer's approval decision.
 */
export const notifyApprovalResolved = async (orderId: string, approved: boolean) => {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    select: { id: true, ticketId: true, mitra: { select: { userId: true } } },
  });

  if (!order || !order.mitra?.userId) {
    throw new Error(`Order ${orderId} atau bengkel tidak ditemukan.`);
  }

  const statusText = approved ? 'disetujui' : 'ditolak';

  return createNotification({
    userId: order.mitra.userId,
    type: 'APPROVAL_RESPONSE' as NotificationType,
    title: 'Persetujuan Direspon',
    message: `Pengajuan Anda pada order ${order.ticketId} telah ${statusText} oleh customer.`,
    orderId: order.id,
  });
};

/**
 * Notify a mechanic when they are assigned a new job.
 */
export const notifyJobAssigned = async (mechanicUserId: string, jobId: string, serviceName: string) => {
  // Fetch job to get order context
  const job = await prisma.job.findUnique({
    where: { id: jobId },
    include: {
      orderItem: {
        include: {
          order: { select: { id: true, ticketId: true } },
        },
      },
    },
  });

  if (!job) throw new Error(`Job ${jobId} tidak ditemukan.`);

  return createNotification({
    userId: mechanicUserId,
    type: 'JOB_ASSIGNED' as NotificationType,
    title: 'Pekerjaan Baru',
    message: `Anda ditugaskan untuk mengerjakan "${serviceName}" pada order ${job.orderItem.order.ticketId}.`,
    orderId: job.orderItem.order.id,
  });
};
