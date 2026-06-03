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
  const where: any = status ? { status } : {};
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
      customer: {
        include: { vehicles: true }
      },
      mitra: { include: { user: { select: { name: true, phone: true } } } },
      vehicle: true,
      items: {
        include: {
          item: true,
          approvals: { orderBy: { requestedAt: 'desc' } },
          jobs: { include: { mechanic: { select: { id: true, name: true, phone: true } } } },
        },
      },
      payment: true,
      statusHistory: { orderBy: { createdAt: 'asc' } },
      photos: { orderBy: { createdAt: 'desc' } },
      driver: { select: { id: true, name: true, phone: true } },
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

  const driver = await prisma.user.findFirst({ where: { id: driverId, role: 'DRIVER' } });
  if (!driver) throw new Error('Driver tidak ditemukan.');

  const mitra = await prisma.mitra.findUnique({ where: { id: mitraId } });
  if (!mitra) throw new Error('Mitra bengkel tidak ditemukan.');

  return prisma.order.update({
    where: { id: orderId },
    data: { 
      driverId, 
      mitraId, 
      status: 'DRIVER_ASSIGNED' as any,
      statusHistory: {
        create: [{ status: 'DRIVER_ASSIGNED' as any, notes: 'Admin menugaskan driver dan bengkel' }]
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

const ACTIVE_STATUSES: any[] = [
  'CONFIRMED', 'DRIVER_ASSIGNED', 'PICKUP_READY', 'ARRIVED_AT_PICKUP',
  'IN_TRANSIT_TO_WORKSHOP', 'AT_MITRA', 'RECEIVED_AT_WORKSHOP', 'RECEIVED_BY_MITRA',
  'INSPECTING', 'WAITING_APPROVAL', 'AWAITING_APPROVAL', 'IN_PROGRESS',
  'COMPLETED', 'READY_FOR_PICKUP', 'DELIVERING', 'IN_DELIVERY', 'DELIVERED'
];

export const getDashboardStats = async () => {
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);

  const totalOrders = await prisma.order.count();
  const pendingOrders = await prisma.order.count({ where: { status: 'PENDING' } });
  const activeOrders = await prisma.order.count({ where: { status: { in: ACTIVE_STATUSES } } });
  const completedOrders = await prisma.order.count({ where: { status: 'FINISHED' } });
  const cancelledOrders = await prisma.order.count({ where: { status: 'CANCELLED' } });
  const todayOrders = await prisma.order.count({ where: { createdAt: { gte: todayStart } } });
  const pendingMitra = await prisma.mitra.findMany({ where: { status: 'INACTIVE' }, include: { user: true }, take: 5 });
  const totalMitra = await prisma.mitra.count();
  const activeMitra = await prisma.mitra.count({ where: { status: 'ACTIVE' } });
  const totalDrivers = await prisma.user.count({ where: { role: 'DRIVER' } });
  const totalCustomers = await prisma.user.count({ where: { role: 'CUSTOMER' } });
  const totalRevenue = await prisma.order.aggregate({ where: { status: 'FINISHED' }, _sum: { totalPrice: true } });
  const todayRevenue = await prisma.order.aggregate({ where: { status: 'FINISHED', createdAt: { gte: todayStart } }, _sum: { totalPrice: true } });
  const recentOrders = await prisma.order.findMany({
    take: 10,
    orderBy: { createdAt: 'desc' },
    include: {
      customer: { select: { name: true, phone: true } },
      mitra: { select: { name: true } },
    },
  });
  const suspendedMitra = await prisma.mitra.count({ where: { status: 'INACTIVE' } });

  return {
    totalOrders,
    pendingOrders,
    activeOrders,
    completedOrders,
    cancelledOrders,
    todayOrders,
    pendingMitra,
    totalMitra,
    activeMitra,
    totalDrivers,
    totalCustomers,
    totalRevenue: totalRevenue._sum.totalPrice || 0,
    todayRevenue: todayRevenue._sum.totalPrice || 0,
    recentOrders,
    suspendedMitra,
  };
};

// ========== MITRA DRIVER MANAGEMENT ==========

export const getMitraDrivers = async (mitraId: string) => {
  const mitra = await prisma.mitra.findUnique({ where: { id: mitraId } });
  if (!mitra) throw new Error('Mitra tidak ditemukan.');

  return (prisma.user as any).findMany({
    where: { managedByMitraId: mitraId, role: 'DRIVER' },
    orderBy: { createdAt: 'desc' },
  });
};

export const addDriverToMitra = async (mitraId: string, data: { name: string; phone: string; password: string; address?: string }) => {
  const mitra = await prisma.mitra.findUnique({ where: { id: mitraId } });
  if (!mitra) throw new Error('Mitra tidak ditemukan.');

  const existing = await prisma.user.findUnique({ where: { phone: data.phone } });
  if (existing) throw new Error('Nomor HP sudah terdaftar.');

  const hashedPassword = await bcrypt.hash(data.password, 10);
  return (prisma.user as any).create({
    data: {
      name: data.name,
      phone: data.phone,
      password: hashedPassword,
      role: 'DRIVER',
      address: data.address,
      managedByMitraId: mitraId,
    },
  });
};

export const removeDriverFromMitra = async (mitraId: string, driverId: string) => {
  const driver = await (prisma.user as any).findFirst({
    where: { id: driverId, managedByMitraId: mitraId, role: 'DRIVER' },
  });
  if (!driver) throw new Error('Driver tidak ditemukan di mitra ini.');

  return prisma.user.update({
    where: { id: driverId },
    data: { managedByMitraId: null },
  });
};

// ========== MITRA MECHANIC MANAGEMENT ==========

export const getMitraMechanics = async (mitraId: string) => {
  const mitra = await prisma.mitra.findUnique({ where: { id: mitraId } });
  if (!mitra) throw new Error('Mitra tidak ditemukan.');

  return (prisma.user as any).findMany({
    where: { managedByMitraId: mitraId, role: 'MECHANIC' },
    orderBy: { createdAt: 'desc' },
  });
};

export const addMechanicToMitra = async (mitraId: string, data: { name: string; phone: string; password: string; address?: string }) => {
  const mitra = await prisma.mitra.findUnique({ where: { id: mitraId } });
  if (!mitra) throw new Error('Mitra tidak ditemukan.');

  const existing = await prisma.user.findUnique({ where: { phone: data.phone } });
  if (existing) throw new Error('Nomor HP sudah terdaftar.');

  const hashedPassword = await bcrypt.hash(data.password, 10);
  return (prisma.user as any).create({
    data: {
      name: data.name,
      phone: data.phone,
      password: hashedPassword,
      role: 'MECHANIC',
      address: data.address,
      managedByMitraId: mitraId,
    },
  });
};

export const updateMechanicStatus = async (mitraId: string, mechanicId: string, data: { name?: string; phone?: string; address?: string }) => {
  const mechanic = await (prisma.user as any).findFirst({
    where: { id: mechanicId, managedByMitraId: mitraId, role: 'MECHANIC' },
  });
  if (!mechanic) throw new Error('Mekanik tidak ditemukan di mitra ini.');

  return prisma.user.update({
    where: { id: mechanicId },
    data,
  });
};
