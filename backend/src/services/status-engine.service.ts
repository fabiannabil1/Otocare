import prisma from '../lib/prisma';
import { OrderStatus } from '@prisma/client';

// ============================================================
// VALID TRANSITIONS MAP
// ============================================================

interface TransitionRule {
  next: OrderStatus[];
  guard?: string; // description of the guard condition
}

export const VALID_TRANSITIONS: Record<OrderStatus, TransitionRule> = {
  PENDING: {
    next: ['CONFIRMED', 'CANCELLED'],
    guard: 'Order must be pending (not yet processed)',
  },
  CONFIRMED: {
    next: ['DRIVER_ASSIGNED', 'AT_MITRA', 'CANCELLED'],
    guard: 'Mitra has confirmed the order. Next depends on service type.',
  },
  DRIVER_ASSIGNED: {
    next: ['PICKUP_READY', 'ARRIVED_AT_PICKUP', 'CANCELLED'],
    guard: 'Driver has been assigned for pickup',
  },
  PICKUP_READY: {
    next: ['ARRIVED_AT_PICKUP', 'IN_TRANSIT_TO_WORKSHOP', 'CANCELLED'],
    guard: 'Driver is ready to proceed to pickup',
  },
  ARRIVED_AT_PICKUP: {
    next: ['IN_TRANSIT_TO_WORKSHOP', 'AT_MITRA', 'CANCELLED'],
    guard: 'Driver has arrived at the pickup location',
  },
  IN_TRANSIT_TO_WORKSHOP: {
    next: ['AT_MITRA', 'CANCELLED'],
    guard: 'Must have driver assigned. Motorcycle en route to workshop.',
  },
  AT_MITRA: {
    next: ['RECEIVED_AT_WORKSHOP', 'RECEIVED_BY_MITRA', 'CANCELLED'],
    guard: 'Motorcycle has arrived at the workshop',
  },
  RECEIVED_AT_WORKSHOP: {
    next: ['INSPECTING', 'CANCELLED'],
    guard: 'Workshop has confirmed receipt. Must have PICKUP photo for PICKUP_DELIVERY type.',
  },
  RECEIVED_BY_MITRA: {
    next: ['INSPECTING', 'CANCELLED'],
    guard: 'Mitra explicitly confirmed receipt of the unit',
  },
  INSPECTING: {
    next: ['WAITING_APPROVAL', 'AWAITING_APPROVAL', 'IN_PROGRESS', 'CANCELLED'],
    guard: 'Motor must be at workshop (RECEIVED_AT_WORKSHOP or RECEIVED_BY_MITRA)',
  },
  WAITING_APPROVAL: {
    next: ['IN_PROGRESS', 'INSPECTING', 'CANCELLED'],
    guard: 'Waiting for customer approval on additional items',
  },
  AWAITING_APPROVAL: {
    next: ['IN_PROGRESS', 'INSPECTING', 'CANCELLED'],
    guard: 'Must have at least one PENDING approval',
  },
  IN_PROGRESS: {
    next: ['COMPLETED', 'CANCELLED'],
    guard: 'All approvals must be resolved (APPROVED or REJECTED). Must have BEFORE photo.',
  },
  COMPLETED: {
    next: ['READY_FOR_PICKUP', 'DELIVERING', 'IN_DELIVERY', 'CANCELLED'],
    guard: 'All work completed. Next depends on service type.',
  },
  READY_FOR_PICKUP: {
    next: ['FINISHED', 'CANCELLED'],
    guard: 'All jobs must be DONE. Customer notified for pickup.',
  },
  DELIVERING: {
    next: ['DELIVERED', 'CANCELLED'],
    guard: 'Motorcycle is being delivered back to customer',
  },
  IN_DELIVERY: {
    next: ['DELIVERED', 'CANCELLED'],
    guard: 'Driver must be assigned. Must have AFTER photo.',
  },
  DELIVERED: {
    next: ['FINISHED', 'CANCELLED'],
    guard: 'Must have DELIVERY photo. Motorcycle delivered to customer.',
  },
  FINISHED: {
    next: [],
    guard: 'Terminal state — order is fully complete',
  },
  CANCELLED: {
    next: [],
    guard: 'Terminal state — order is cancelled',
  },
};

// ============================================================
// GUARD VALIDATORS
// ============================================================

async function guardInTransitToWorkshop(orderId: string): Promise<{ valid: boolean; error?: string }> {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    select: { driverId: true },
  });
  if (!order) return { valid: false, error: 'Order tidak ditemukan.' };
  if (!order.driverId) {
    return { valid: false, error: 'Driver harus ditugaskan sebelum motor dalam perjalanan ke bengkel.' };
  }
  return { valid: true };
}

async function guardReceivedAtWorkshop(orderId: string): Promise<{ valid: boolean; error?: string }> {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    select: { serviceType: true },
  });
  if (!order) return { valid: false, error: 'Order tidak ditemukan.' };

  // For PICKUP_DELIVERY type, must have PICKUP photo
  if (order.serviceType === 'PICKUP_DELIVERY') {
    const pickupPhoto = await prisma.orderPhoto.findFirst({
      where: { orderId, type: 'PICKUP' },
    });
    if (!pickupPhoto) {
      return { valid: false, error: 'Foto PICKUP wajib diupload untuk order Pickup & Delivery sebelum konfirmasi penerimaan.' };
    }
  }
  return { valid: true };
}

async function guardInspecting(orderId: string): Promise<{ valid: boolean; error?: string }> {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    select: { status: true },
  });
  if (!order) return { valid: false, error: 'Order tidak ditemukan.' };

  // Motor must be at workshop first
  const allowedPrevious = ['RECEIVED_AT_WORKSHOP', 'RECEIVED_BY_MITRA', 'AT_MITRA'];
  if (!allowedPrevious.includes(order.status)) {
    // Note: This guard is for the transition FROM allowedPrevious → INSPECTING.
    // The transition map already ensures only those statuses can go to INSPECTING.
    // We do an additional check anyway for runtime safety.
    return { valid: false, error: 'Motor harus sudah diterima di bengkel sebelum inspeksi dimulai.' };
  }
  return { valid: true };
}

async function guardAwaitingApproval(orderId: string): Promise<{ valid: boolean; error?: string }> {
  // Must have at least one PENDING approval
  const pendingCount = await prisma.approval.count({
    where: {
      orderItem: { orderId },
      status: 'PENDING',
    },
  });
  if (pendingCount === 0) {
    return { valid: false, error: 'Harus ada minimal 1 permintaan persetujuan (PENDING) sebelum status AWAITING_APPROVAL.' };
  }
  return { valid: true };
}

async function guardInProgress(orderId: string): Promise<{ valid: boolean; error?: string }> {
  // 1. All approvals must be resolved (APPROVED or REJECTED)
  const pendingApprovals = await prisma.approval.count({
    where: {
      orderItem: { orderId },
      status: 'PENDING',
    },
  });
  if (pendingApprovals > 0) {
    return { valid: false, error: `Masih ada ${pendingApprovals} permintaan persetujuan yang belum direspon customer.` };
  }

  // 2. Must have at least one BEFORE photo
  const beforePhoto = await prisma.orderPhoto.findFirst({
    where: { orderId, type: 'BEFORE' },
  });
  if (!beforePhoto) {
    return { valid: false, error: 'Foto BEFORE wajib diupload sebelum memulai pengerjaan.' };
  }

  return { valid: true };
}

async function guardReadyForPickup(orderId: string): Promise<{ valid: boolean; error?: string }> {
  // All jobs must be DONE
  const incompleteJobs = await prisma.job.count({
    where: {
      orderItem: { orderId },
      status: { not: 'DONE' },
    },
  });
  if (incompleteJobs > 0) {
    return { valid: false, error: `Masih ada ${incompleteJobs} pekerjaan yang belum selesai (DONE).` };
  }
  return { valid: true };
}

async function guardInDelivery(orderId: string): Promise<{ valid: boolean; error?: string }> {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    select: { driverId: true },
  });
  if (!order) return { valid: false, error: 'Order tidak ditemukan.' };

  // 1. Driver must be assigned
  if (!order.driverId) {
    return { valid: false, error: 'Driver harus ditugaskan sebelum pengantaran dimulai.' };
  }

  // 2. Must have AFTER photo
  const afterPhoto = await prisma.orderPhoto.findFirst({
    where: { orderId, type: 'AFTER' },
  });
  if (!afterPhoto) {
    return { valid: false, error: 'Foto AFTER wajib diupload sebelum pengantaran.' };
  }

  return { valid: true };
}

async function guardDelivered(orderId: string): Promise<{ valid: boolean; error?: string }> {
  // Must have DELIVERY photo
  const deliveryPhoto = await prisma.orderPhoto.findFirst({
    where: { orderId, type: 'DELIVERY' },
  });
  if (!deliveryPhoto) {
    return { valid: false, error: 'Foto DELIVERY wajib diupload sebelum konfirmasi pengantaran selesai.' };
  }
  return { valid: true };
}

// Map guard names to functions
const GUARD_FUNCTIONS: Record<string, (orderId: string) => Promise<{ valid: boolean; error?: string }>> = {
  IN_TRANSIT_TO_WORKSHOP: guardInTransitToWorkshop,
  RECEIVED_AT_WORKSHOP: guardReceivedAtWorkshop,
  INSPECTING: guardInspecting,
  AWAITING_APPROVAL: guardAwaitingApproval,
  IN_PROGRESS: guardInProgress,
  READY_FOR_PICKUP: guardReadyForPickup,
  IN_DELIVERY: guardInDelivery,
  DELIVERED: guardDelivered,
};

// ============================================================
// PUBLIC API
// ============================================================

/**
 * Validate whether a status transition is allowed.
 * Checks both the transition map AND any guard conditions.
 */
export const validateTransition = async (
  orderId: string,
  currentStatus: OrderStatus,
  nextStatus: OrderStatus
): Promise<{ valid: boolean; error?: string }> => {
  // Check if transition is in the allowed map
  const rule = VALID_TRANSITIONS[currentStatus];
  if (!rule) {
    return { valid: false, error: `Status saat ini (${currentStatus}) tidak dikenal.` };
  }

  if (!rule.next.includes(nextStatus)) {
    return {
      valid: false,
      error: `Tidak dapat berpindah dari status ${currentStatus} ke ${nextStatus}. Transisi yang valid: ${rule.next.join(', ')}`,
    };
  }

  // Check guard conditions for the TARGET status
  const guard = GUARD_FUNCTIONS[nextStatus];
  if (guard) {
    const result = await guard(orderId);
    if (!result.valid) return result;
  }

  return { valid: true };
};

/**
 * Execute a validated status transition.
 * Validates the transition, then updates the order status
 * and creates a status history entry. Applies timestamp side effects.
 */
export const executeTransition = async (
  orderId: string,
  nextStatus: OrderStatus,
  actorId?: string
): Promise<any> => {
  // Get the current order
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    select: { id: true, status: true, serviceType: true },
  });
  if (!order) throw new Error('Order tidak ditemukan.');

  // Validate the transition
  const validation = await validateTransition(orderId, order.status, nextStatus);
  if (!validation.valid) {
    throw new Error(validation.error || 'Transisi status tidak valid.');
  }

  // Prepare timestamp side effects
  const updateData: any = {
    status: nextStatus,
    statusHistory: {
      create: [{
        status: nextStatus,
        notes: `Status diubah ke ${nextStatus}${actorId ? ' oleh actor ' + actorId : ''}`,
      }],
    },
  };

  // Timestamp side effects
  if (nextStatus === 'CONFIRMED') {
    updateData.confirmedAt = new Date();
  }
  if (nextStatus === 'READY_FOR_PICKUP' || nextStatus === 'DELIVERED') {
    updateData.estimatedCompletion = new Date();
  }
  if (nextStatus === 'FINISHED') {
    updateData.estimatedCompletion = new Date();
  }

  // Side effect: when IN_PROGRESS, set all related Job startedAt if null
  if (nextStatus === 'IN_PROGRESS') {
    await prisma.job.updateMany({
      where: {
        orderItem: { orderId },
        startedAt: null,
      },
      data: { startedAt: new Date() },
    });
  }

  // Side effect: when DELIVERED or FINISHED, decrement mitra capacity
  if (nextStatus === 'FINISHED') {
    const mitraId = (await prisma.order.findUnique({ where: { id: orderId }, select: { mitraId: true } }))?.mitraId;
    if (mitraId) {
      await prisma.mitra.update({
        where: { id: mitraId },
        data: { currentServiceCount: { decrement: 1 } },
      });
    }
  }

  // Execute the update
  const updatedOrder = await prisma.order.update({
    where: { id: orderId },
    data: updateData,
    include: {
      items: { include: { item: true } },
      mitra: true,
      customer: { select: { id: true, name: true, phone: true } },
      driver: { select: { id: true, name: true, phone: true } },
      vehicle: true,
      payment: true,
      statusHistory: { orderBy: { createdAt: 'asc' } },
    },
  });

  return updatedOrder;
};

/**
 * Get all valid next statuses for a given current status.
 */
export const getValidNextStatuses = (currentStatus: OrderStatus): OrderStatus[] => {
  const rule = VALID_TRANSITIONS[currentStatus];
  return rule ? rule.next : [];
};
