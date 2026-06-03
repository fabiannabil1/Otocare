import prisma from '../lib/prisma';
import { executeTransition } from './status-engine.service';

// ============================================================
// DRIVER PROFILE
// ============================================================

/**
 * Get driver profile with User info and managed Mitra info.
 */
export const getDriverProfile = async (userId: string) => {
  const driver = await prisma.user.findFirst({
    where: { id: userId, role: 'DRIVER' },
    select: {
      id: true,
      name: true,
      phone: true,
      imageUrl: true,
      role: true,
      createdAt: true,
      managedByMitra: {
        select: { id: true, name: true, address: true, imageUrl: true },
      },
    },
  });
  if (!driver) throw new Error('Driver tidak ditemukan.');
  return driver;
};

/**
 * Update driver availability status.
 * Validates the driver exists and the status value is valid.
 */
export const updateDriverStatus = async (userId: string, status: string) => {
  const driver = await prisma.user.findFirst({
    where: { id: userId, role: 'DRIVER' },
    select: { id: true },
  });
  if (!driver) throw new Error('Driver tidak ditemukan.');

  const validStatuses = ['AVAILABLE', 'BUSY', 'OFFLINE'];
  if (!validStatuses.includes(status)) {
    throw new Error(`Status tidak valid. Pilih: ${validStatuses.join(', ')}`);
  }

  return { driverId: driver.id, status };
};

// ============================================================
// DRIVER ORDERS
// ============================================================

/**
 * Get all orders assigned to this driver, with mitra and customer info.
 */
export const getDriverOrders = async (userId: string) => {
  return prisma.order.findMany({
    where: { driverId: userId },
    include: {
      mitra: { select: { id: true, name: true, address: true, imageUrl: true } },
      customer: { select: { id: true, name: true, phone: true } },
      vehicle: true,
      items: { include: { item: true } },
      photos: true,
    },
    orderBy: { createdAt: 'desc' },
  });
};

/**
 * Get the driver's current active order (not yet DELIVERED / FINISHED / CANCELLED).
 */
export const getDriverActiveOrder = async (userId: string) => {
  return prisma.order.findFirst({
    where: {
      driverId: userId,
      status: { notIn: ['DELIVERED', 'FINISHED', 'CANCELLED'] },
    },
    include: {
      mitra: { select: { id: true, name: true, address: true, imageUrl: true } },
      customer: { select: { id: true, name: true, phone: true } },
      vehicle: true,
      items: { include: { item: true } },
      photos: true,
    },
  });
};

/**
 * Get completed / cancelled orders history for this driver.
 */
export const getDriverHistory = async (userId: string) => {
  return prisma.order.findMany({
    where: {
      driverId: userId,
      status: { in: ['DELIVERED', 'FINISHED', 'CANCELLED'] },
    },
    include: {
      mitra: { select: { id: true, name: true, address: true, imageUrl: true } },
      customer: { select: { id: true, name: true, phone: true } },
      vehicle: true,
      items: { include: { item: true } },
    },
    orderBy: { updatedAt: 'desc' },
  });
};

// ============================================================
// DRIVER WORKFLOW ACTIONS
// ============================================================

/**
 * Driver confirms accepting the pickup job.
 * Transitions order from DRIVER_ASSIGNED → PICKUP_READY.
 */
export const acceptPickupOrder = async (userId: string, orderId: string) => {
  const order = await prisma.order.findFirst({
    where: { id: orderId, driverId: userId },
    select: { id: true, status: true },
  });
  if (!order) throw new Error('Order tidak ditemukan atau bukan milik driver ini.');

  return executeTransition(orderId, 'PICKUP_READY', userId);
};

/**
 * Driver has picked up motor from customer.
 * Creates a PICKUP photo and transitions to IN_TRANSIT_TO_WORKSHOP.
 */
export const confirmPickup = async (
  userId: string,
  orderId: string,
  photoUrl: string,
  notes?: string
) => {
  const order = await prisma.order.findFirst({
    where: { id: orderId, driverId: userId },
    select: { id: true, status: true },
  });
  if (!order) throw new Error('Order tidak ditemukan atau bukan milik driver ini.');

  // Create PICKUP photo record
  await prisma.orderPhoto.create({
    data: {
      orderId,
      type: 'PICKUP',
      photoUrl,
      notes: notes || null,
    },
  });

  // Transition to IN_TRANSIT_TO_WORKSHOP
  return executeTransition(orderId, 'IN_TRANSIT_TO_WORKSHOP', userId);
};

/**
 * Driver has delivered motor to workshop.
 * Transitions IN_TRANSIT_TO_WORKSHOP → AT_MITRA → RECEIVED_AT_WORKSHOP.
 */
export const confirmDeliveredToWorkshop = async (userId: string, orderId: string) => {
  const order = await prisma.order.findFirst({
    where: { id: orderId, driverId: userId },
    select: { id: true, status: true },
  });
  if (!order) throw new Error('Order tidak ditemukan atau bukan milik driver ini.');

  // If already AT_MITRA, just finalize to RECEIVED_AT_WORKSHOP
  if (order.status === 'AT_MITRA') {
    return executeTransition(orderId, 'RECEIVED_AT_WORKSHOP', userId);
  }

  // Step 1: Mark arrived at workshop
  await executeTransition(orderId, 'AT_MITRA', userId);

  // Step 2: Confirm receipt at workshop
  return executeTransition(orderId, 'RECEIVED_AT_WORKSHOP', userId);
};

/**
 * Driver accepts the return delivery assignment.
 * Transitions order to IN_DELIVERY.
 */
export const acceptDeliveryOrder = async (userId: string, orderId: string) => {
  const order = await prisma.order.findFirst({
    where: { id: orderId, driverId: userId },
    select: { id: true, status: true },
  });
  if (!order) throw new Error('Order tidak ditemukan atau bukan milik driver ini.');

  return executeTransition(orderId, 'IN_DELIVERY', userId);
};

/**
 * Driver has delivered motor back to customer.
 * Creates a DELIVERY photo and transitions to DELIVERED.
 */
export const confirmDeliveredToCustomer = async (
  userId: string,
  orderId: string,
  photoUrl: string,
  notes?: string
) => {
  const order = await prisma.order.findFirst({
    where: { id: orderId, driverId: userId },
    select: { id: true, status: true },
  });
  if (!order) throw new Error('Order tidak ditemukan atau bukan milik driver ini.');

  // Create DELIVERY photo record (must exist before transition — guard checks for it)
  await prisma.orderPhoto.create({
    data: {
      orderId,
      type: 'DELIVERY',
      photoUrl,
      notes: notes || null,
    },
  });

  // Transition to DELIVERED
  return executeTransition(orderId, 'DELIVERED', userId);
};
