import prisma from '../lib/prisma';
import bcrypt from 'bcryptjs';

// ========== MASTER DATA (CRUD Harga) ==========

export const getAllMasterItems = async () => {
  return prisma.masterItem.findMany({ 
    where: { deletedAt: null },
    orderBy: { type: 'asc' } 
  });
};

export const createMasterItem = async (data: { name: string; type: 'SERVICE' | 'PART'; price: number; description?: string; imageUrl?: string }) => {
  return prisma.masterItem.create({ data });
};

export const updateMasterItem = async (id: string, data: { name?: string; price?: number; description?: string; imageUrl?: string }) => {
  return prisma.masterItem.update({ where: { id }, data });
};

export const deleteMasterItem = async (id: string) => {
  return prisma.masterItem.update({ 
    where: { id }, 
    data: { deletedAt: new Date() } 
  });
};

// ========== ORDER MANAGEMENT ==========

export const getAllOrders = async (status?: string) => {
  const where = status ? { status: status as any } : {};
  return prisma.order.findMany({
    where,
    include: {
      customer: { select: { id: true, name: true, phone: true, address: true } },
      mitra: { include: { user: { select: { phone: true } } } },
      vehicle: true,
      items: { include: { item: true } },
    },
    orderBy: { createdAt: 'desc' },
  });
};

export const getOrderDetail = async (orderId: string) => {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: {
      customer: true,
      mitra: { include: { user: { select: { name: true, phone: true } } } },
      vehicle: true,
      items: { include: { item: true } },
      payment: true,
      statusHistory: { orderBy: { createdAt: 'asc' } },
    },
  });
  if (!order) throw new Error('Order tidak ditemukan.');
  return order;
};

// ========== DISPATCH (Assign Driver + Bengkel) ==========

export const dispatchOrder = async (orderId: string, driverId: string, mitraId: string) => {
  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order) throw new Error('Order tidak ditemukan.');
  if (order.status !== 'PENDING') throw new Error('Order sudah di-dispatch atau sudah selesai.');

  // Verifikasi driver & mitra exist
  const driver = await prisma.user.findFirst({ where: { id: driverId, role: 'DRIVER' } });
  if (!driver) throw new Error('Driver tidak ditemukan.');

  const mitra = await prisma.mitra.findUnique({ where: { id: mitraId } });
  if (!mitra) throw new Error('Mitra bengkel tidak ditemukan.');

  return prisma.order.update({
    where: { id: orderId },
    data: { 
      driverId, 
      mitraId, 
      status: 'DRIVER_ASSIGNED',
      statusHistory: {
        create: [{ status: 'DRIVER_ASSIGNED', notes: 'Admin menugaskan driver dan bengkel' }]
      }
    },
    include: {
      customer: { select: { name: true, phone: true } },
      mitra: { include: { user: { select: { phone: true } } } },
      driver: { select: { name: true, phone: true } },
      items: { include: { item: true } },
      statusHistory: true,
    },
  });
};

// ========== UPDATE STATUS ORDER ==========

export const updateOrderStatus = async (orderId: string, status: string) => {
  return prisma.order.update({
    where: { id: orderId },
    data: { 
      status: status as any,
      statusHistory: {
        create: [{ status: status as any, notes: `Status diubah oleh Admin menjadi ${status}` }]
      }
    },
    include: {
      customer: { select: { name: true, phone: true } },
      mitra: { include: { user: { select: { phone: true } } } },
      driver: { select: { name: true, phone: true } },
      items: { include: { item: true } },
      statusHistory: true,
    },
  });
};

// ========== MITRA MANAGEMENT ==========

export const getAllMitra = async () => {
  return prisma.mitra.findMany({ 
    include: { user: { select: { id: true, name: true, phone: true } } },
    orderBy: { createdAt: 'desc' } 
  });
};

export const createMitra = async (data: { name: string; ownerName: string; phone: string; address: string; password: string }) => {
  const hashedPassword = await bcrypt.hash(data.password, 10);
  return prisma.$transaction(async (tx) => {
    const user = await tx.user.create({
      data: {
        name: data.ownerName,
        phone: data.phone,
        password: hashedPassword,
        role: 'MITRA',
      }
    });
    return tx.mitra.create({
      data: {
        userId: user.id,
        name: data.name,
        address: data.address,
        status: 'ACTIVE'
      }
    });
  });
};

export const updateMitra = async (id: string, data: { name?: string; address?: string; status?: 'ACTIVE' | 'INACTIVE' }) => {
  return prisma.mitra.update({ where: { id }, data });
};

// ========== DRIVER MANAGEMENT ==========

export const getAllDrivers = async () => {
  return prisma.user.findMany({ where: { role: 'DRIVER' }, orderBy: { createdAt: 'desc' } });
};

export const createDriver = async (data: { name: string; phone: string; password: string; address?: string }) => {
  const existing = await prisma.user.findUnique({ where: { phone: data.phone } });
  if (existing) throw new Error('Nomor HP sudah terdaftar.');

  const hashedPassword = await bcrypt.hash(data.password, 10);
  return prisma.user.create({
    data: { ...data, password: hashedPassword, role: 'DRIVER' },
  });
};

// ========== DASHBOARD STATS ==========

export const getDashboardStats = async () => {
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);

  const [
    totalOrders, 
    pendingOrders, 
    activeOrders, 
    completedOrders, 
    todayOrders,
    pendingMitra, 
    totalMitra, 
    activeMitra,
    totalDrivers, 
    totalCustomers, 
    totalRevenue,
    todayRevenue
  ] = await Promise.all([
    prisma.order.count(),
    prisma.order.count({ where: { status: 'PENDING' } }),
    prisma.order.count({ where: { status: { in: ['DRIVER_ASSIGNED', 'AT_MITRA', 'IN_PROGRESS', 'WAITING_APPROVAL', 'DELIVERING'] } } }),
    prisma.order.count({ where: { status: 'FINISHED' } }),
    prisma.order.count({ where: { createdAt: { gte: todayStart } } }),
    prisma.mitra.findMany({ where: { status: 'INACTIVE' }, include: { user: true }, take: 5 }),
    prisma.mitra.count(),
    prisma.mitra.count({ where: { status: 'ACTIVE' } }),
    prisma.user.count({ where: { role: 'DRIVER' } }),
    prisma.user.count({ where: { role: 'CUSTOMER' } }),
    prisma.order.aggregate({
      where: { status: 'FINISHED' },
      _sum: { totalPrice: true }
    }),
    prisma.order.aggregate({
      where: { status: 'FINISHED', createdAt: { gte: todayStart } },
      _sum: { totalPrice: true }
    })
  ]);

  return { 
    totalOrders, 
    pendingOrders, 
    activeOrders, 
    completedOrders, 
    todayOrders,
    pendingMitra, 
    totalMitra, 
    activeMitra,
    totalDrivers, 
    totalCustomers,
    totalRevenue: totalRevenue._sum.totalPrice || 0,
    todayRevenue: todayRevenue._sum.totalPrice || 0
  };
};
