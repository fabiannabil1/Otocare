"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getDashboardStats = exports.createDriver = exports.getAllDrivers = exports.updateMitra = exports.createMitra = exports.getAllMitra = exports.updateOrderStatus = exports.dispatchOrder = exports.getOrderDetail = exports.getAllOrders = exports.deleteMasterItem = exports.updateMasterItem = exports.createMasterItem = exports.getAllMasterItems = void 0;
const prisma_1 = __importDefault(require("../lib/prisma"));
const bcryptjs_1 = __importDefault(require("bcryptjs"));
// ========== MASTER DATA (CRUD Harga) ==========
const getAllMasterItems = async () => {
    return prisma_1.default.masterItem.findMany({
        where: { deletedAt: null },
        orderBy: { type: 'asc' }
    });
};
exports.getAllMasterItems = getAllMasterItems;
const createMasterItem = async (data) => {
    return prisma_1.default.masterItem.create({ data });
};
exports.createMasterItem = createMasterItem;
const updateMasterItem = async (id, data) => {
    return prisma_1.default.masterItem.update({ where: { id }, data });
};
exports.updateMasterItem = updateMasterItem;
const deleteMasterItem = async (id) => {
    return prisma_1.default.masterItem.update({
        where: { id },
        data: { deletedAt: new Date() }
    });
};
exports.deleteMasterItem = deleteMasterItem;
// ========== ORDER MANAGEMENT ==========
const getAllOrders = async (status) => {
    const where = status ? { status: status } : {};
    return prisma_1.default.order.findMany({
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
exports.getAllOrders = getAllOrders;
const getOrderDetail = async (orderId) => {
    const order = await prisma_1.default.order.findUnique({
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
    if (!order)
        throw new Error('Order tidak ditemukan.');
    return order;
};
exports.getOrderDetail = getOrderDetail;
// ========== DISPATCH (Assign Driver + Bengkel) ==========
const dispatchOrder = async (orderId, driverId, mitraId) => {
    const order = await prisma_1.default.order.findUnique({ where: { id: orderId } });
    if (!order)
        throw new Error('Order tidak ditemukan.');
    if (order.status !== 'PENDING')
        throw new Error('Order sudah di-dispatch atau sudah selesai.');
    // Verifikasi driver & mitra exist
    const driver = await prisma_1.default.user.findFirst({ where: { id: driverId, role: 'DRIVER' } });
    if (!driver)
        throw new Error('Driver tidak ditemukan.');
    const mitra = await prisma_1.default.mitra.findUnique({ where: { id: mitraId } });
    if (!mitra)
        throw new Error('Mitra bengkel tidak ditemukan.');
    return prisma_1.default.order.update({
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
exports.dispatchOrder = dispatchOrder;
// ========== UPDATE STATUS ORDER ==========
const updateOrderStatus = async (orderId, status) => {
    return prisma_1.default.order.update({
        where: { id: orderId },
        data: {
            status: status,
            statusHistory: {
                create: [{ status: status, notes: `Status diubah oleh Admin menjadi ${status}` }]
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
exports.updateOrderStatus = updateOrderStatus;
// ========== MITRA MANAGEMENT ==========
const getAllMitra = async () => {
    return prisma_1.default.mitra.findMany({
        include: { user: { select: { id: true, name: true, phone: true } } },
        orderBy: { createdAt: 'desc' }
    });
};
exports.getAllMitra = getAllMitra;
const createMitra = async (data) => {
    const hashedPassword = await bcryptjs_1.default.hash(data.password, 10);
    return prisma_1.default.$transaction(async (tx) => {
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
exports.createMitra = createMitra;
const updateMitra = async (id, data) => {
    return prisma_1.default.mitra.update({ where: { id }, data });
};
exports.updateMitra = updateMitra;
// ========== DRIVER MANAGEMENT ==========
const getAllDrivers = async () => {
    return prisma_1.default.user.findMany({ where: { role: 'DRIVER' }, orderBy: { createdAt: 'desc' } });
};
exports.getAllDrivers = getAllDrivers;
const createDriver = async (data) => {
    const existing = await prisma_1.default.user.findUnique({ where: { phone: data.phone } });
    if (existing)
        throw new Error('Nomor HP sudah terdaftar.');
    const hashedPassword = await bcryptjs_1.default.hash(data.password, 10);
    return prisma_1.default.user.create({
        data: { ...data, password: hashedPassword, role: 'DRIVER' },
    });
};
exports.createDriver = createDriver;
// ========== DASHBOARD STATS ==========
const getDashboardStats = async () => {
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const [totalOrders, pendingOrders, activeOrders, completedOrders, todayOrders, pendingMitra, totalMitra, activeMitra, totalDrivers, totalCustomers, totalRevenue, todayRevenue] = await Promise.all([
        prisma_1.default.order.count(),
        prisma_1.default.order.count({ where: { status: 'PENDING' } }),
        prisma_1.default.order.count({ where: { status: { in: ['DRIVER_ASSIGNED', 'AT_MITRA', 'IN_PROGRESS', 'WAITING_APPROVAL', 'DELIVERING'] } } }),
        prisma_1.default.order.count({ where: { status: 'FINISHED' } }),
        prisma_1.default.order.count({ where: { createdAt: { gte: todayStart } } }),
        prisma_1.default.mitra.findMany({ where: { status: 'INACTIVE' }, include: { user: true }, take: 5 }),
        prisma_1.default.mitra.count(),
        prisma_1.default.mitra.count({ where: { status: 'ACTIVE' } }),
        prisma_1.default.user.count({ where: { role: 'DRIVER' } }),
        prisma_1.default.user.count({ where: { role: 'CUSTOMER' } }),
        prisma_1.default.order.aggregate({
            where: { status: 'FINISHED' },
            _sum: { totalPrice: true }
        }),
        prisma_1.default.order.aggregate({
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
exports.getDashboardStats = getDashboardStats;
//# sourceMappingURL=admin.service.js.map