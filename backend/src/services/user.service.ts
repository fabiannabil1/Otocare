import prisma from '../lib/prisma';
import bcrypt from 'bcryptjs';
import { generateToken, AuthPayload } from '../middlewares/auth';

// ========== AUTH ==========

export const registerCustomer = async (name: string, phone: string, password: string, address?: string) => {
  const existing = await prisma.user.findUnique({ where: { phone } });
  if (existing) throw new Error('Nomor HP sudah terdaftar.');

  const hashedPassword = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({
    data: { name, phone, password: hashedPassword, role: 'CUSTOMER', address },
  });

  const token = generateToken({ id: user.id, role: user.role, phone: user.phone });
  return { user: { id: user.id, name: user.name, phone: user.phone, role: user.role }, token };
};

export const loginUser = async (phone: string, password: string) => {
  console.log('Login attempt for phone:', phone);
  const user = await prisma.user.findUnique({ where: { phone } });
  if (!user) {
    console.log('User not found in DB for phone:', phone);
    throw new Error('Nomor HP belum terdaftar.');
  }

  const valid = await bcrypt.compare(password, user.password);
  if (!valid) throw new Error('Password salah.');

  const token = generateToken({ id: user.id, role: user.role, phone: user.phone });
  return { user: { id: user.id, name: user.name, phone: user.phone, role: user.role }, token };
};

// ========== KATALOG HARGA ==========

export const getServiceCatalog = async (mitraId?: string) => {
  return prisma.masterItem.findMany({
    where: {
      OR: [
        { mitraId: null }, // Produk Global
        { mitraId: mitraId }, // Produk spesifik bengkel ini
      ],
    },
    orderBy: { type: 'asc' },
  });
};

export const getActiveMitra = async () => {
  const mitras = await prisma.mitra.findMany({
    where: { status: 'ACTIVE' },
    include: {
      user: {
        select: {
          name: true,
          phone: true
        }
      }
    }
  });

  // Map to flat structure for frontend convenience
  return mitras.map(m => ({
    id: m.id,
    name: m.name,
    ownerName: m.user.name,
    address: m.address,
    phone: m.user.phone,
    imageUrl: m.imageUrl,
    latitude: m.latitude,
    longitude: m.longitude
  }));
};

// ========== KENDARAAN (VEHICLE) ==========

export const registerVehicle = async (customerId: string, plateNumber: string, brand: string, model?: string) => {
  const existing = await prisma.customerVehicle.findUnique({ where: { plateNumber } });
  if (existing) throw new Error('Kendaraan dengan plat nomor ini sudah terdaftar.');

  return prisma.customerVehicle.create({
    data: { customerId, plateNumber, brand, model },
  });
};

export const getMyVehicles = async (customerId: string) => {
  return prisma.customerVehicle.findMany({ where: { customerId } });
};

// ========== BOOKING / ORDER ==========

export const createOrder = async (
  customerId: string,
  data: {
    mitraId: string;
    vehicleId: string;
    complaint: string;
    pickupSchedule?: string;
    address: string;
    latitude?: number;
    longitude?: number;
    serviceType: 'PICKUP_DELIVERY' | 'ON_SITE';
    serviceIds: string[]; // ID dari MasterItem yang dipilih
  }
) => {
  // Generate ticket ID (OTC-XXXXX)
  const count = await prisma.order.count();
  const ticketId = `OTC-${String(count + 1).padStart(5, '0')}`;

  // Ambil harga dari Master Data
  const masterItems = await prisma.masterItem.findMany({
    where: { id: { in: data.serviceIds } },
  });

  const serviceCost = masterItems.reduce((sum, item) => sum + item.price, 0);
  const deliveryFee = data.serviceType === 'ON_SITE' ? 25000 : 15000; // ON_SITE lebih mahal sedikit
  const totalPrice = serviceCost + deliveryFee;

  const order = await prisma.order.create({
    data: {
      ticketId,
      customerId,
      mitraId: data.mitraId,
      vehicleId: data.vehicleId,
      serviceType: data.serviceType,
      complaint: data.complaint,
      pickupAddress: data.address,
      latitude: data.latitude,
      longitude: data.longitude,
      pickupSchedule: data.pickupSchedule ? new Date(data.pickupSchedule) : null,
      serviceCost,
      deliveryFee,
      totalPrice,
      items: {
        create: masterItems.map((item) => ({
          itemId: item.id,
          quantity: 1,
          priceSnapshot: item.price,
          isApproved: true,
        })),
      },
      statusHistory: {
        create: [{ status: 'PENDING', notes: `Order ${data.serviceType} dibuat oleh customer` }]
      },
      payment: {
        create: {
          amount: totalPrice,
          status: 'PENDING'
        }
      }
    },
    include: { items: { include: { item: true } }, vehicle: true, payment: true },
  });

  // Update Kapasitas Bengkel
  await prisma.mitra.update({
    where: { id: data.mitraId },
    data: { currentServiceCount: { increment: 1 } }
  });

  return order;
};


export const getMyOrders = async (userId: string, role: string) => {
  const where = role === 'DRIVER' ? { driverId: userId } : { customerId: userId };
  return prisma.order.findMany({
    where,
    include: { items: { include: { item: true } }, mitra: true, customer: true, vehicle: true, payment: true, statusHistory: true },
    orderBy: { createdAt: 'desc' },
  });
};

export const getOrderDetail = async (orderId: string, userId: string, role: string) => {
  const where = role === 'DRIVER' ? { id: orderId, driverId: userId } : { id: orderId, customerId: userId };
  
  const order = await prisma.order.findFirst({
    where,
    include: { items: { include: { item: true } }, mitra: true, driver: true, vehicle: true, payment: true, statusHistory: { orderBy: { createdAt: 'asc' } } },
  });
  if (!order) throw new Error('Order tidak ditemukan atau Anda tidak memiliki akses.');
  return order;
};

// ========== APPROVAL ==========

export const approveAdditionalItems = async (orderId: string, customerId: string, approve: boolean) => {
  // Verifikasi order milik customer ini
  const order = await prisma.order.findFirst({
    where: { id: orderId, customerId, status: 'WAITING_APPROVAL' },
    include: { items: true },
  });
  if (!order) throw new Error('Order tidak ditemukan atau tidak dalam status menunggu persetujuan.');

  if (approve) {
    // Setujui semua item yang pending
    await prisma.orderItem.updateMany({
      where: { orderId, isApproved: false },
      data: { isApproved: true },
    });

    // Hitung ulang total harga
    const allItems = await prisma.orderItem.findMany({ where: { orderId } });
    const newServiceCost = allItems.reduce((sum, item) => sum + item.priceSnapshot * item.quantity, 0);
    const newTotal = newServiceCost + order.deliveryFee;

    // Update order dan tambahkan history
    const updated = await prisma.order.update({
      where: { id: orderId },
      data: { 
        serviceCost: newServiceCost,
        totalPrice: newTotal, 
        status: 'IN_PROGRESS',
        statusHistory: {
          create: [{ status: 'IN_PROGRESS', notes: 'Tambahan item disetujui customer' }]
        }
      },
      include: { items: { include: { item: true } } },
    });
    
    // Update payment transaction amount
    await prisma.paymentTransaction.update({
      where: { orderId },
      data: { amount: newTotal }
    });
    
    return updated;
  } else {
    // Tolak: hapus item yang belum disetujui, kembalikan status
    await prisma.orderItem.deleteMany({
      where: { orderId, isApproved: false },
    });

    return prisma.order.update({
      where: { id: orderId },
      data: { 
        status: 'IN_PROGRESS',
        statusHistory: {
          create: [{ status: 'IN_PROGRESS', notes: 'Tambahan item ditolak customer' }]
        }
      },
      include: { items: { include: { item: true } } },
    });
  }
};

export const driverUpdateOrderStatus = async (orderId: string, driverId: string, status: string) => {
  const order = await prisma.order.findFirst({
    where: { id: orderId, driverId },
  });
  if (!order) throw new Error('Tugas tidak ditemukan atau bukan milik Anda.');

  const allowedStatus = ['ARRIVED_AT_PICKUP', 'AT_MITRA', 'DELIVERING', 'FINISHED'];
  if (!allowedStatus.includes(status)) throw new Error('Status tidak valid untuk Driver.');

  return prisma.order.update({
    where: { id: orderId },
    data: { 
      status: status as any,
      statusHistory: {
        create: [{ status: status as any, notes: `Update status oleh Driver: ${status}` }]
      }
    },
  });
};

// ========== PROFILE MANAGEMENT ==========

export const getProfile = async (userId: string) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, name: true, phone: true, address: true, role: true, createdAt: true }
  });
  if (!user) throw new Error('User tidak ditemukan.');
  return user;
};

export const updateProfile = async (userId: string, data: { name?: string, phone?: string, address?: string }) => {
  return prisma.user.update({
    where: { id: userId },
    data,
    select: { id: true, name: true, phone: true, address: true, role: true }
  });
};
