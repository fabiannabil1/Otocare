"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.setDefaultAddress = exports.deleteAddress = exports.updateAddress = exports.addAddress = exports.getAddresses = exports.updateProfile = exports.getProfile = exports.driverUpdateOrderStatus = exports.approveAdditionalItems = exports.getOrderDetail = exports.getMyOrders = exports.createOrder = exports.renameVehicle = exports.getMyVehicles = exports.registerVehicle = exports.getActiveMitra = exports.getServiceCatalog = exports.loginUser = exports.registerCustomer = void 0;
const prisma_1 = __importDefault(require("../lib/prisma"));
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const auth_1 = require("../middlewares/auth");
// ========== AUTH ==========
const registerCustomer = async (name, phone, password, address) => {
    const existing = await prisma_1.default.user.findUnique({ where: { phone } });
    if (existing)
        throw new Error('Nomor HP sudah terdaftar.');
    const hashedPassword = await bcryptjs_1.default.hash(password, 10);
    const user = await prisma_1.default.user.create({
        data: { name, phone, password: hashedPassword, role: 'CUSTOMER', address },
    });
    const token = (0, auth_1.generateToken)({ id: user.id, role: user.role, phone: user.phone });
    return { user: { id: user.id, name: user.name, phone: user.phone, role: user.role }, token };
};
exports.registerCustomer = registerCustomer;
const loginUser = async (phone, password) => {
    console.log('Login attempt for phone:', phone);
    const user = await prisma_1.default.user.findUnique({ where: { phone } });
    if (!user) {
        console.log('User not found in DB for phone:', phone);
        throw new Error('Nomor HP belum terdaftar.');
    }
    const valid = await bcryptjs_1.default.compare(password, user.password);
    if (!valid)
        throw new Error('Password salah.');
    const token = (0, auth_1.generateToken)({ id: user.id, role: user.role, phone: user.phone });
    return { user: { id: user.id, name: user.name, phone: user.phone, role: user.role }, token };
};
exports.loginUser = loginUser;
// ========== KATALOG HARGA ==========
const getServiceCatalog = async (mitraId) => {
    return prisma_1.default.masterItem.findMany({
        where: {
            OR: [
                { mitraId: null }, // Produk Global
                { mitraId: mitraId }, // Produk spesifik bengkel ini
            ],
        },
        orderBy: { type: 'asc' },
    });
};
exports.getServiceCatalog = getServiceCatalog;
const getActiveMitra = async () => {
    const mitras = await prisma_1.default.mitra.findMany({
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
exports.getActiveMitra = getActiveMitra;
// ========== KENDARAAN (VEHICLE) ==========
const registerVehicle = async (customerId, plateNumber, brand, model, nickname) => {
    const existing = await prisma_1.default.customerVehicle.findUnique({ where: { plateNumber } });
    if (existing)
        throw new Error('Kendaraan dengan plat nomor ini sudah terdaftar.');
    return prisma_1.default.customerVehicle.create({
        data: { customerId, plateNumber, brand, model, nickname },
    });
};
exports.registerVehicle = registerVehicle;
const getMyVehicles = async (customerId) => {
    return prisma_1.default.customerVehicle.findMany({
        where: { customerId },
        orderBy: { createdAt: 'asc' }
    });
};
exports.getMyVehicles = getMyVehicles;
const renameVehicle = async (customerId, vehicleId, nickname) => {
    const existing = await prisma_1.default.customerVehicle.findFirst({ where: { id: vehicleId, customerId } });
    if (!existing)
        throw new Error('Kendaraan tidak ditemukan.');
    return prisma_1.default.customerVehicle.update({
        where: { id: vehicleId },
        data: { nickname }
    });
};
exports.renameVehicle = renameVehicle;
// ========== BOOKING / ORDER ==========
const createOrder = async (customerId, data) => {
    // Cegah booking ganda: pastikan kendaraan tidak sedang dalam servis aktif
    const activeOrder = await prisma_1.default.order.findFirst({
        where: {
            vehicleId: data.vehicleId,
            status: { notIn: ['FINISHED', 'CANCELLED'] },
        },
    });
    if (activeOrder) {
        throw new Error(`Kendaraan ini masih dalam proses servis (Ticket: ${activeOrder.ticketId}). Selesaikan atau batalkan order tersebut terlebih dahulu.`);
    }
    // Generate ticket ID (OTC-XXXXX)
    const count = await prisma_1.default.order.count();
    const ticketId = `OTC-${String(count + 1).padStart(5, '0')}`;
    // Ambil harga dari Master Data
    const masterItems = await prisma_1.default.masterItem.findMany({
        where: { id: { in: data.serviceIds } },
    });
    const serviceCost = masterItems.reduce((sum, item) => sum + item.price, 0);
    const deliveryFee = data.serviceType === 'ON_SITE' ? 25000 : 15000; // ON_SITE lebih mahal sedikit
    const totalPrice = serviceCost + deliveryFee;
    const order = await prisma_1.default.order.create({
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
    await prisma_1.default.mitra.update({
        where: { id: data.mitraId },
        data: { currentServiceCount: { increment: 1 } }
    });
    return order;
};
exports.createOrder = createOrder;
const getMyOrders = async (userId, role) => {
    const where = role === 'DRIVER' ? { driverId: userId } : { customerId: userId };
    return prisma_1.default.order.findMany({
        where,
        include: { items: { include: { item: true } }, mitra: true, customer: true, vehicle: true, payment: true, statusHistory: true },
        orderBy: { createdAt: 'desc' },
    });
};
exports.getMyOrders = getMyOrders;
const getOrderDetail = async (orderId, userId, role) => {
    const where = role === 'DRIVER' ? { id: orderId, driverId: userId } : { id: orderId, customerId: userId };
    const order = await prisma_1.default.order.findFirst({
        where,
        include: { items: { include: { item: true } }, mitra: true, driver: true, vehicle: true, payment: true, statusHistory: { orderBy: { createdAt: 'asc' } } },
    });
    if (!order)
        throw new Error('Order tidak ditemukan atau Anda tidak memiliki akses.');
    return order;
};
exports.getOrderDetail = getOrderDetail;
// ========== APPROVAL ==========
const approveAdditionalItems = async (orderId, customerId, approve) => {
    // Verifikasi order milik customer ini
    const order = await prisma_1.default.order.findFirst({
        where: { id: orderId, customerId, status: 'WAITING_APPROVAL' },
        include: { items: true },
    });
    if (!order)
        throw new Error('Order tidak ditemukan atau tidak dalam status menunggu persetujuan.');
    if (approve) {
        // Setujui semua item yang pending
        await prisma_1.default.orderItem.updateMany({
            where: { orderId, isApproved: false },
            data: { isApproved: true },
        });
        // Hitung ulang total harga
        const allItems = await prisma_1.default.orderItem.findMany({ where: { orderId } });
        const newServiceCost = allItems.reduce((sum, item) => sum + item.priceSnapshot * item.quantity, 0);
        const newTotal = newServiceCost + order.deliveryFee;
        // Update order dan tambahkan history
        const updated = await prisma_1.default.order.update({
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
        await prisma_1.default.paymentTransaction.update({
            where: { orderId },
            data: { amount: newTotal }
        });
        return updated;
    }
    else {
        // Tolak: hapus item yang belum disetujui, kembalikan status
        await prisma_1.default.orderItem.deleteMany({
            where: { orderId, isApproved: false },
        });
        return prisma_1.default.order.update({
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
exports.approveAdditionalItems = approveAdditionalItems;
const driverUpdateOrderStatus = async (orderId, driverId, status) => {
    const order = await prisma_1.default.order.findFirst({
        where: { id: orderId, driverId },
    });
    if (!order)
        throw new Error('Tugas tidak ditemukan atau bukan milik Anda.');
    const allowedStatus = ['ARRIVED_AT_PICKUP', 'AT_MITRA', 'DELIVERING', 'FINISHED'];
    if (!allowedStatus.includes(status))
        throw new Error('Status tidak valid untuk Driver.');
    return prisma_1.default.order.update({
        where: { id: orderId },
        data: {
            status: status,
            statusHistory: {
                create: [{ status: status, notes: `Update status oleh Driver: ${status}` }]
            }
        },
    });
};
exports.driverUpdateOrderStatus = driverUpdateOrderStatus;
// ========== PROFILE MANAGEMENT ==========
const getProfile = async (userId) => {
    const user = await prisma_1.default.user.findUnique({
        where: { id: userId },
        select: { id: true, name: true, phone: true, address: true, role: true, createdAt: true }
    });
    if (!user)
        throw new Error('User tidak ditemukan.');
    return user;
};
exports.getProfile = getProfile;
const updateProfile = async (userId, data) => {
    return prisma_1.default.user.update({
        where: { id: userId },
        data,
        select: { id: true, name: true, phone: true, address: true, role: true }
    });
};
exports.updateProfile = updateProfile;
// ========== ADDRESS MANAGEMENT (Multi-Address) ==========
const getAddresses = async (userId) => {
    return prisma_1.default.userAddress.findMany({
        where: { userId },
        orderBy: [{ isDefault: 'desc' }, { createdAt: 'desc' }],
    });
};
exports.getAddresses = getAddresses;
const addAddress = async (userId, data) => {
    // Jika ini alamat pertama atau diminta sebagai default, set sebagai default
    const existingCount = await prisma_1.default.userAddress.count({ where: { userId } });
    const shouldBeDefault = data.isDefault || existingCount === 0;
    if (shouldBeDefault) {
        // Reset semua alamat lain dari default
        await prisma_1.default.userAddress.updateMany({
            where: { userId, isDefault: true },
            data: { isDefault: false },
        });
    }
    return prisma_1.default.userAddress.create({
        data: {
            userId,
            label: data.label,
            address: data.address,
            latitude: data.latitude,
            longitude: data.longitude,
            isDefault: shouldBeDefault,
        },
    });
};
exports.addAddress = addAddress;
const updateAddress = async (userId, addressId, data) => {
    const existing = await prisma_1.default.userAddress.findFirst({ where: { id: addressId, userId } });
    if (!existing)
        throw new Error('Alamat tidak ditemukan.');
    return prisma_1.default.userAddress.update({
        where: { id: addressId },
        data,
    });
};
exports.updateAddress = updateAddress;
const deleteAddress = async (userId, addressId) => {
    const existing = await prisma_1.default.userAddress.findFirst({ where: { id: addressId, userId } });
    if (!existing)
        throw new Error('Alamat tidak ditemukan.');
    await prisma_1.default.userAddress.delete({ where: { id: addressId } });
    // Jika yang dihapus adalah default, set alamat pertama yang tersisa sebagai default
    if (existing.isDefault) {
        const firstRemaining = await prisma_1.default.userAddress.findFirst({ where: { userId }, orderBy: { createdAt: 'asc' } });
        if (firstRemaining) {
            await prisma_1.default.userAddress.update({ where: { id: firstRemaining.id }, data: { isDefault: true } });
        }
    }
    return { message: 'Alamat berhasil dihapus.' };
};
exports.deleteAddress = deleteAddress;
const setDefaultAddress = async (userId, addressId) => {
    const existing = await prisma_1.default.userAddress.findFirst({ where: { id: addressId, userId } });
    if (!existing)
        throw new Error('Alamat tidak ditemukan.');
    // Reset semua, lalu set yang dipilih
    await prisma_1.default.userAddress.updateMany({ where: { userId, isDefault: true }, data: { isDefault: false } });
    return prisma_1.default.userAddress.update({ where: { id: addressId }, data: { isDefault: true } });
};
exports.setDefaultAddress = setDefaultAddress;
//# sourceMappingURL=user.service.js.map