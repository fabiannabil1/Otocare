import prisma from '../lib/prisma';
import { PhotoType, OrderStatus } from '@prisma/client';

/**
 * Upload a photo for an order.
 * Validates that the mitra owns the order.
 */
export const uploadOrderPhoto = async (
  mitraId: string,
  orderId: string,
  type: PhotoType,
  photoUrl: string,
  notes?: string
) => {
  // Validate mitra owns the order
  const order = await prisma.order.findFirst({
    where: { id: orderId, mitraId },
    select: { id: true },
  });
  if (!order) throw new Error('Order tidak ditemukan atau Anda tidak memiliki akses.');

  return prisma.orderPhoto.create({
    data: {
      orderId,
      type,
      photoUrl,
      notes,
    },
  });
};

/**
 * Get all photos for an order.
 */
export const getOrderPhotos = async (orderId: string) => {
  return prisma.orderPhoto.findMany({
    where: { orderId },
    orderBy: { createdAt: 'asc' },
  });
};

/**
 * Get photos for an order filtered by type.
 */
export const getOrderPhotosByType = async (orderId: string, type: PhotoType) => {
  return prisma.orderPhoto.findMany({
    where: { orderId, type },
    orderBy: { createdAt: 'asc' },
  });
};

/**
 * Validate that required photos exist for a target status transition.
 * Returns which mandatory photo types are missing.
 */
export const validateRequiredPhotos = async (
  orderId: string,
  nextStatus: OrderStatus
): Promise<{ valid: boolean; missing: PhotoType[] }> => {
  // Map of status transitions that require specific photo types
  const requiredPhotos: Record<string, PhotoType[]> = {
    RECEIVED_AT_WORKSHOP: ['PICKUP'],       // PICKUP_DELIVERY type needs PICKUP photo
    INSPECTING: [],                          // No strict requirement at this stage for photo gate
    IN_PROGRESS: ['BEFORE'],                 // Must have BEFORE photo before starting work
    READY_FOR_PICKUP: ['AFTER'],             // Must have AFTER photo before marking ready
    IN_DELIVERY: ['AFTER'],                  // Must have AFTER photo for delivery
    DELIVERED: ['DELIVERY'],                 // Must have DELIVERY photo
  };

  const required = requiredPhotos[nextStatus];
  if (!required || required.length === 0) {
    return { valid: true, missing: [] };
  }

  const missing: PhotoType[] = [];

  for (const photoType of required) {
    // Special case: PICKUP photo is only required for PICKUP_DELIVERY service type
    if (photoType === 'PICKUP') {
      const order = await prisma.order.findUnique({
        where: { id: orderId },
        select: { serviceType: true },
      });
      if (order?.serviceType !== 'PICKUP_DELIVERY') continue;
    }

    const exists = await prisma.orderPhoto.findFirst({
      where: { orderId, type: photoType },
    });
    if (!exists) {
      missing.push(photoType);
    }
  }

  return {
    valid: missing.length === 0,
    missing,
  };
};

/**
 * Check if an order has photos of a specific type.
 */
export const hasPhotoOfType = async (orderId: string, type: PhotoType): Promise<boolean> => {
  const photo = await prisma.orderPhoto.findFirst({
    where: { orderId, type },
  });
  return !!photo;
};
