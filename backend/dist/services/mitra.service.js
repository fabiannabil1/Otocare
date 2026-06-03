"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.assignMechanicToOrder = exports.deleteMechanic = exports.addMechanic = exports.getMechanics = exports.updateMitraProfile = exports.getMitraProfile = exports.updateMitraJobStatus = exports.confirmUnitReceipt = exports.deleteMitraProduct = exports.addMitraProduct = exports.getMitraProducts = exports.inputDiagnosis = exports.addExtraItems = exports.getJobHistory = exports.getJobDetail = exports.getActiveJobs = exports.registerMitra = exports.loginMitra = void 0;
const prisma_1 = __importDefault(require("../lib/prisma"));
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const JWT_SECRET = process.env.JWT_SECRET || 'ottocare-secret-key-change-in-production';
// ========== AUTH MITRA (Unified with User) ==========
const loginMitra = async (phone, password) => {
    // Login lewat tabel User karena Auth tersentralisasi
    const user = await prisma_1.default.user.findFirst({
        where: { phone, role: 'MITRA' },
        include: { mitraProfile: true }
    });
    if (!user)
        throw new Error('Akun Bengkel tidak ditemukan.');
    const valid = await bcryptjs_1.default.compare(password, user.password);
    if (!valid)
        throw new Error('Password salah.');
    if (user.mitraProfile?.status === 'INACTIVE') {
        throw new Error('Akun bengkel Anda sedang menunggu persetujuan Admin.');
    }
    const token = jsonwebtoken_1.default.sign({ id: user.id, mitraId: user.mitraProfile?.id, role: 'MITRA', phone: user.phone }, JWT_SECRET, { expiresIn: '7d' });
    return {
        user: { id: user.id, name: user.name, phone: user.phone, role: user.role },
        mitra: user.mitraProfile,
        token
    };
};
exports.loginMitra = loginMitra;
const registerMitra = async (name, ownerName, phone, address, password, imageUrl) => {
    // 1. Cek duplikasi di tabel User
    const existing = await prisma_1.default.user.findUnique({ where: { phone } });
    if (existing)
        throw new Error('Nomor HP sudah terdaftar di sistem.');
    const hashedPassword = await bcryptjs_1.default.hash(password, 10);
    // 2. Gunakan Transaksi untuk membuat User + Mitra Profile
    const result = await prisma_1.default.$transaction(async (tx) => {
        const user = await tx.user.create({
            data: {
                name: ownerName,
                phone,
                password: hashedPassword,
                role: 'MITRA',
            }
        });
        const mitra = await tx.mitra.create({
            data: {
                userId: user.id,
                name, // Nama Bengkel
                address,
                imageUrl,
                status: 'INACTIVE'
            }
        });
        return { user, mitra };
    });
    return {
        message: 'Pendaftaran bengkel berhasil. Menunggu verifikasi admin.',
        mitra: result.mitra
    };
};
exports.registerMitra = registerMitra;
// ========== JOBS (Order yang di-assign ke bengkel ini) ==========
const getActiveJobs = async (mitraId) => {
    return prisma_1.default.order.findMany({
        where: {
            mitraId,
            status: { notIn: ['FINISHED', 'CANCELLED'] },
        },
        include: { items: { include: { item: true } }, customer: { select: { name: true, phone: true } } },
        orderBy: { createdAt: 'desc' },
    });
};
exports.getActiveJobs = getActiveJobs;
const getJobDetail = async (orderId, mitraId) => {
    const order = await prisma_1.default.order.findFirst({
        where: { id: orderId, mitraId },
        include: { items: { include: { item: true } }, customer: { select: { name: true, phone: true } } },
    });
    if (!order)
        throw new Error('Job tidak ditemukan.');
    return order;
};
exports.getJobDetail = getJobDetail;
const getJobHistory = async (mitraId) => {
    return prisma_1.default.order.findMany({
        where: { mitraId, status: { in: ['FINISHED', 'CANCELLED'] } },
        include: { items: { include: { item: true } }, customer: { select: { name: true, phone: true } } },
        orderBy: { createdAt: 'desc' },
    });
};
exports.getJobHistory = getJobHistory;
// ========== TAMBAH ITEM SERVIS (butuh approval customer) ==========
const addExtraItems = async (orderId, mitraId, itemIds) => {
    // Verifikasi order milik bengkel ini
    const order = await prisma_1.default.order.findFirst({
        where: { id: orderId, mitraId, status: 'IN_PROGRESS' },
    });
    if (!order)
        throw new Error('Job tidak ditemukan atau tidak sedang dikerjakan.');
    // Ambil harga dari Master Data (harga dikunci!)
    const masterItems = await prisma_1.default.masterItem.findMany({
        where: { id: { in: itemIds } },
    });
    if (masterItems.length === 0)
        throw new Error('Item tidak ditemukan di Master Data.');
    // Tambah item dengan status isApproved = false (menunggu customer)
    await prisma_1.default.orderItem.createMany({
        data: masterItems.map((item) => ({
            orderId,
            itemId: item.id,
            quantity: 1,
            priceSnapshot: item.price,
            isApproved: false, // BUTUH APPROVAL!
        })),
    });
    // Ubah status order jadi WAITING_APPROVAL
    const updated = await prisma_1.default.order.update({
        where: { id: orderId },
        data: {
            status: 'WAITING_APPROVAL',
            statusHistory: {
                create: [{ status: 'WAITING_APPROVAL', notes: 'Mitra mengajukan tambahan item servis' }]
            }
        },
        include: { items: { include: { item: true } }, customer: { select: { name: true, phone: true } } },
    });
    return updated;
};
exports.addExtraItems = addExtraItems;
// ========== UPDATE STATUS JOB & DIAGNOSIS ==========
const inputDiagnosis = async (orderId, mitraId, diagnosis, inspectionNotes) => {
    const order = await prisma_1.default.order.findFirst({
        where: { id: orderId, mitraId },
    });
    if (!order)
        throw new Error('Job tidak ditemukan.');
    return prisma_1.default.order.update({
        where: { id: orderId },
        data: {
            diagnosis,
            inspectionNotes,
            statusHistory: {
                create: [{ status: order.status, notes: `Mekanik menginput hasil pengecekan: ${diagnosis}` }]
            }
        },
        include: { items: { include: { item: true } } },
    });
};
exports.inputDiagnosis = inputDiagnosis;
// ========== PRODUCT MANAGEMENT (Mitra can manage their own products) ==========
const getMitraProducts = async (mitraId) => {
    return prisma_1.default.masterItem.findMany({
        where: { mitraId, deletedAt: null },
        orderBy: { createdAt: 'desc' },
    });
};
exports.getMitraProducts = getMitraProducts;
const addMitraProduct = async (mitraId, data) => {
    return prisma_1.default.masterItem.create({
        data: {
            ...data,
            mitraId,
        },
    });
};
exports.addMitraProduct = addMitraProduct;
const deleteMitraProduct = async (id, mitraId) => {
    return prisma_1.default.masterItem.update({
        where: { id, mitraId },
        data: { deletedAt: new Date() }
    });
};
exports.deleteMitraProduct = deleteMitraProduct;
const confirmUnitReceipt = async (mitraId, orderId) => {
    const order = await prisma_1.default.order.findFirst({
        where: { id: orderId, mitraId, status: 'AT_MITRA' }
    });
    if (!order)
        throw new Error('Order tidak ditemukan atau belum dilaporkan sampai oleh kurir.');
    return prisma_1.default.order.update({
        where: { id: orderId },
        data: {
            status: 'RECEIVED_BY_MITRA',
            statusHistory: {
                create: [{ status: 'RECEIVED_BY_MITRA', notes: 'Bengkel mengonfirmasi penerimaan fisik unit motor.' }]
            }
        }
    });
};
exports.confirmUnitReceipt = confirmUnitReceipt;
const updateMitraJobStatus = async (mitraId, jobId, status) => {
    const updatedJob = await prisma_1.default.order.update({
        where: { id: jobId, mitraId },
        data: {
            status: status,
            statusHistory: {
                create: [{ status: status, notes: `Update status oleh Bengkel: ${status}` }]
            }
        }
    });
    // Jika servis selesai (COMPLETED atau FINISHED), kurangi kapasitas berjalan
    if (status === 'COMPLETED' || status === 'FINISHED') {
        await prisma_1.default.mitra.update({
            where: { id: mitraId },
            data: { currentServiceCount: { decrement: 1 } }
        });
    }
    return updatedJob;
};
exports.updateMitraJobStatus = updateMitraJobStatus;
// ========== PROFILE MANAGEMENT ==========
const getMitraProfile = async (mitraId) => {
    const mitra = await prisma_1.default.mitra.findUnique({
        where: { id: mitraId },
        include: { user: { select: { name: true, phone: true } } }
    });
    if (!mitra)
        throw new Error('Profil bengkel tidak ditemukan.');
    return mitra;
};
exports.getMitraProfile = getMitraProfile;
const updateMitraProfile = async (mitraId, data) => {
    return prisma_1.default.mitra.update({
        where: { id: mitraId },
        data
    });
};
exports.updateMitraProfile = updateMitraProfile;
// ========== MECHANIC MANAGEMENT ==========
const getMechanics = async (mitraId) => {
    return prisma_1.default.user.findMany({
        where: { managedByMitraId: mitraId, role: 'DRIVER' },
        select: { id: true, name: true, phone: true, createdAt: true }
    });
};
exports.getMechanics = getMechanics;
const addMechanic = async (mitraId, data) => {
    const hashedPassword = await bcryptjs_1.default.hash(data.password || '123456', 10);
    return prisma_1.default.user.create({
        data: {
            name: data.name,
            phone: data.phone,
            password: hashedPassword,
            role: 'DRIVER',
            managedByMitraId: mitraId
        }
    });
};
exports.addMechanic = addMechanic;
const deleteMechanic = async (mitraId, mechanicId) => {
    return prisma_1.default.user.delete({
        where: { id: mechanicId, managedByMitraId: mitraId }
    });
};
exports.deleteMechanic = deleteMechanic;
const assignMechanicToOrder = async (mitraId, orderId, mechanicId) => {
    const order = await prisma_1.default.order.findFirst({
        where: { id: orderId, mitraId }
    });
    if (!order)
        throw new Error('Order tidak ditemukan.');
    const mechanic = await prisma_1.default.user.findFirst({
        where: { id: mechanicId, managedByMitraId: mitraId, role: 'DRIVER' }
    });
    if (!mechanic)
        throw new Error('Mekanik tidak valid atau bukan milik bengkel Anda.');
    return prisma_1.default.order.update({
        where: { id: orderId },
        data: {
            driverId: mechanicId,
            status: 'DRIVER_ASSIGNED',
            statusHistory: {
                create: [{ status: 'DRIVER_ASSIGNED', notes: `Mekanik ${mechanic.name} ditugaskan oleh bengkel.` }]
            }
        }
    });
};
exports.assignMechanicToOrder = assignMechanicToOrder;
//# sourceMappingURL=mitra.service.js.map