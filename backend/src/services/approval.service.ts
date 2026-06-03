import prisma from '../lib/prisma';

/**
 * Create a new approval request for an additional service item.
 * Validates that the mitra owns the order and creates an Approval record.
 * Updates order status to AWAITING_APPROVAL if transitioning from an inspecting state.
 */
export const createApproval = async (
  mitraId: string,
  orderItemId: string,
  data: {
    title: string;
    description?: string;
    photoUrl?: string;
    additionalPrice: number;
  }
) => {
  // Validate the orderItem exists and belongs to an order owned by this mitra
  const orderItem = await prisma.orderItem.findUnique({
    where: { id: orderItemId },
    include: {
      order: {
        select: { id: true, mitraId: true, status: true },
      },
    },
  });

  if (!orderItem) throw new Error('Item order tidak ditemukan.');
  if (orderItem.order.mitraId !== mitraId) {
    throw new Error('Anda tidak memiliki akses ke order ini.');
  }

  // Create the approval
  const approval = await prisma.approval.create({
    data: {
      orderItemId,
      title: data.title,
      description: data.description,
      photoUrl: data.photoUrl,
      additionalPrice: data.additionalPrice,
      status: 'PENDING',
    },
  });

  // If order is in a state where we need to transition to AWAITING_APPROVAL
  const allowedStatuses = ['INSPECTING', 'RECEIVED_AT_WORKSHOP', 'RECEIVED_BY_MITRA', 'AT_MITRA'];
  if (allowedStatuses.includes(orderItem.order.status)) {
    await prisma.order.update({
      where: { id: orderItem.order.id },
      data: {
        status: 'AWAITING_APPROVAL',
        statusHistory: {
          create: [{
            status: 'AWAITING_APPROVAL',
            notes: `Mitra mengajukan persetujuan: ${data.title} (Rp ${data.additionalPrice.toLocaleString()})`,
          }],
        },
      },
    });
  }

  return approval;
};

/**
 * Customer responds to an approval request (APPROVED or REJECTED).
 * Validates the user owns the order. If all approvals resolved, transitions order.
 */
export const respondToApproval = async (
  userId: string,
  approvalId: string,
  data: {
    status: 'APPROVED' | 'REJECTED';
    customerNote?: string;
  }
) => {
  // Find the approval with its order context
  const approval = await prisma.approval.findUnique({
    where: { id: approvalId },
    include: {
      orderItem: {
        include: {
          order: {
            select: { id: true, customerId: true, status: true },
          },
        },
      },
    },
  });

  if (!approval) throw new Error('Permintaan persetujuan tidak ditemukan.');
  if (approval.orderItem.order.customerId !== userId) {
    throw new Error('Anda tidak memiliki akses ke order ini.');
  }
  if (approval.status !== 'PENDING') {
    throw new Error('Permintaan persetujuan ini sudah direspon sebelumnya.');
  }

  // Update the approval
  const updated = await prisma.approval.update({
    where: { id: approvalId },
    data: {
      status: data.status,
      customerNote: data.customerNote,
      respondedAt: new Date(),
    },
  });

  const orderId = approval.orderItem.order.id;

  // If approved, mark the related OrderItem as approved
  if (data.status === 'APPROVED') {
    await prisma.orderItem.update({
      where: { id: approval.orderItemId },
      data: { isApproved: true },
    });

    // Recalculate order total price
    const allItems = await prisma.orderItem.findMany({
      where: { orderId },
    });
    const newServiceCost = allItems.reduce((sum, item) => sum + item.priceSnapshot * item.quantity, 0);

    const order = await prisma.order.findUnique({
      where: { id: orderId },
      select: { deliveryFee: true },
    });
    const newTotal = newServiceCost + (order?.deliveryFee || 0);

    await prisma.order.update({
      where: { id: orderId },
      data: { serviceCost: newServiceCost, totalPrice: newTotal },
    });

    // Update payment amount
    await prisma.paymentTransaction.updateMany({
      where: { orderId },
      data: { amount: newTotal },
    });
  }

  // Check if all approvals for this order are resolved
  const allResolved = await checkAllApprovalsResolved(orderId);

  if (allResolved && data.status === 'APPROVED') {
    // Ensure at least one was approved — if all rejected, don't go to IN_PROGRESS yet
    const approvedCount = await prisma.approval.count({
      where: {
        orderItem: { orderId },
        status: 'APPROVED',
      },
    });

    const currentStatus = approval.orderItem.order.status;
    const canTransition = ['AWAITING_APPROVAL', 'WAITING_APPROVAL', 'INSPECTING'].includes(currentStatus);

    if (canTransition) {
      await prisma.order.update({
        where: { id: orderId },
        data: {
          status: 'IN_PROGRESS',
          statusHistory: {
            create: [{
              status: 'IN_PROGRESS',
              notes: 'Semua persetujuan telah direspon customer. Pengerjaan dimulai.',
            }],
          },
        },
      });
    }
  } else if (allResolved && data.status === 'REJECTED') {
    // All resolved but some rejected — go back to INSPECTING or stay
    const currentStatus = approval.orderItem.order.status;
    if (currentStatus === 'AWAITING_APPROVAL' || currentStatus === 'WAITING_APPROVAL') {
      await prisma.order.update({
        where: { id: orderId },
        data: {
          status: 'INSPECTING',
          statusHistory: {
            create: [{
              status: 'INSPECTING',
              notes: 'Customer menolak beberapa item. Kembali ke inspeksi.',
            }],
          },
        },
      });
    }
  }

  return updated;
};

/**
 * Get all pending approval requests for an order.
 */
export const getPendingApprovals = async (orderId: string) => {
  return prisma.approval.findMany({
    where: {
      orderItem: { orderId },
      status: 'PENDING',
    },
    include: {
      orderItem: {
        include: {
          item: true,
        },
      },
    },
    orderBy: { requestedAt: 'asc' },
  });
};

/**
 * Check if all approvals for a given order have been resolved (no PENDING left).
 */
export const checkAllApprovalsResolved = async (orderId: string): Promise<boolean> => {
  const pendingCount = await prisma.approval.count({
    where: {
      orderItem: { orderId },
      status: 'PENDING',
    },
  });
  return pendingCount === 0;
};

/**
 * Get all approvals for an order (any status).
 */
export const getOrderApprovals = async (orderId: string) => {
  return prisma.approval.findMany({
    where: {
      orderItem: { orderId },
    },
    include: {
      orderItem: {
        include: {
          item: true,
        },
      },
    },
    orderBy: { requestedAt: 'asc' },
  });
};
