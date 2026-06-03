import prisma from '../lib/prisma';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'ottocare-secret-key-change-in-production';

// ========== AUTH MITRA (Unified with User) ==========

export const loginMitra = async (phone: string, password: string) => {
  // Login lewat tabel User karena Auth tersentralisasi
  const user = await prisma.user.findFirst({ 
    where: { phone, role: 'MITRA' },
    include: { mitraProfile: true }
  });
  
  if (!user) throw new Error('Akun Bengkel tidak ditemukan.');

  const valid = await bcrypt.compare(password, user.password);
  if (!valid) throw new Error('Password salah.');

  if (user.mitraProfile?.status === 'INACTIVE') {
    throw new Error('Akun bengkel Anda sedang menunggu persetujuan Admin.');
  }

  const token = jwt.sign(
    { id: user.id, mitraId: user.mitraProfile?.id, role: 'MITRA', phone: user.phone }, 
    JWT_SECRET, 
    { expiresIn: '7d' }
  );

  return { 
    user: { id: user.id, name: user.name, phone: user.phone, role: user.role }, 
    mitra: user.mitraProfile,
    token 
  };
};

export const registerMitra = async (name: string, ownerName: string, phone: string, address: string, password: string, imageUrl?: string) => {
  // 1. Cek duplikasi di tabel User
  const existing = await prisma.user.findUnique({ where: { phone } });
  if (existing) throw new Error('Nomor HP sudah terdaftar di sistem.');

  const hashedPassword = await bcrypt.hash(password, 10);

  // 2. Gunakan Transaksi untuk membuat User + Mitra Profile
  const result = await prisma.$transaction(async (tx) => {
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

// ========== JOBS (Order yang di-assign ke bengkel ini) ==========

export const getActiveJobs = async (mitraId: string) => {
  return prisma.order.findMany({
    where: {
      mitraId,
      status: { notIn: ['FINISHED', 'CANCELLED'] },
    },
    include: { items: { include: { item: true } }, customer: { select: { name: true, phone: true } } },
    orderBy: { createdAt: 'desc' },
  });
};

export const getJobDetail = async (orderId: string, mitraId: string) => {
  const order = await prisma.order.findFirst({
    where: { id: orderId, mitraId },
    include: { items: { include: { item: true } }, customer: { select: { name: true, phone: true } } },
  });
  if (!order) throw new Error('Job tidak ditemukan.');
  return order;
};

export const getJobHistory = async (mitraId: string) => {
  return prisma.order.findMany({
    where: { mitraId, status: { in: ['FINISHED', 'CANCELLED'] } },
    include: { items: { include: { item: true } }, customer: { select: { name: true, phone: true } } },
    orderBy: { createdAt: 'desc' },
  });
};

// ========== TAMBAH ITEM SERVIS (butuh approval customer) ==========

export const addExtraItems = async (orderId: string, mitraId: string, itemIds: string[]) => {
  // Verifikasi order milik bengkel ini
  const order = await prisma.order.findFirst({
    where: { id: orderId, mitraId, status: 'IN_PROGRESS' },
  });
  if (!order) throw new Error('Job tidak ditemukan atau tidak sedang dikerjakan.');

  // Ambil harga dari Master Data (harga dikunci!)
  const masterItems = await prisma.masterItem.findMany({
    where: { id: { in: itemIds } },
  });

  if (masterItems.length === 0) throw new Error('Item tidak ditemukan di Master Data.');

  // Tambah item dengan status isApproved = false (menunggu customer)
  await prisma.orderItem.createMany({
    data: masterItems.map((item) => ({
      orderId,
      itemId: item.id,
      quantity: 1,
      priceSnapshot: item.price,
      isApproved: false, // BUTUH APPROVAL!
    })),
  });

  // Ubah status order jadi WAITING_APPROVAL
  const updated = await prisma.order.update({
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

// ========== UPDATE STATUS JOB & DIAGNOSIS ==========

export const inputDiagnosis = async (orderId: string, mitraId: string, diagnosis: string, inspectionNotes?: string) => {
  const order = await prisma.order.findFirst({
    where: { id: orderId, mitraId },
  });
  if (!order) throw new Error('Job tidak ditemukan.');

  return prisma.order.update({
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
// ========== PRODUCT MANAGEMENT (Mitra can manage their own products) ==========

export const getMitraProducts = async (mitraId: string) => {
  return prisma.masterItem.findMany({
    where: { mitraId, deletedAt: null },
    orderBy: { createdAt: 'desc' },
  });
};

export const addMitraProduct = async (
  mitraId: string,
  data: { name: string; type: 'SERVICE' | 'PART'; price: number; description?: string; imageUrl?: string }
) => {
  return prisma.masterItem.create({
    data: {
      ...data,
      mitraId,
    },
  });
};

export const deleteMitraProduct = async (id: string, mitraId: string) => {
  return prisma.masterItem.update({
    where: { id, mitraId },
    data: { deletedAt: new Date() }
  });
};

export const confirmUnitReceipt = async (mitraId: string, orderId: string) => {
  const order = await prisma.order.findFirst({
    where: { id: orderId, mitraId, status: 'AT_MITRA' }
  });
  if (!order) throw new Error('Order tidak ditemukan atau belum dilaporkan sampai oleh kurir.');

  return prisma.order.update({
    where: { id: orderId },
    data: { 
      status: 'RECEIVED_BY_MITRA',
      statusHistory: {
        create: [{ status: 'RECEIVED_BY_MITRA', notes: 'Bengkel mengonfirmasi penerimaan fisik unit motor.' }]
      }
    }
  });
};

export const updateMitraJobStatus = async (mitraId: string, jobId: string, status: string) => {
  const updatedJob = await prisma.order.update({
    where: { id: jobId, mitraId },
    data: { 
      status: status as any,
      statusHistory: {
        create: [{ status: status as any, notes: `Update status oleh Bengkel: ${status}` }]
      }
    }
  });

  // Jika servis selesai (COMPLETED atau FINISHED), kurangi kapasitas berjalan
  if (status === 'COMPLETED' || status === 'FINISHED') {
    await prisma.mitra.update({
      where: { id: mitraId },
      data: { currentServiceCount: { decrement: 1 } }
    });
  }

  return updatedJob;
};

// ========== PROFILE MANAGEMENT ==========

export const getMitraProfile = async (mitraId: string) => {
  const mitra = await prisma.mitra.findUnique({
    where: { id: mitraId },
    include: { user: { select: { name: true, phone: true } } }
  });
  if (!mitra) throw new Error('Profil bengkel tidak ditemukan.');
  return mitra;
};

export const updateMitraProfile = async (
  mitraId: string, 
  data: { name?: string; address?: string; latitude?: number; longitude?: number; imageUrl?: string; maxCapacity?: number; currentServiceCount?: number }
) => {
  return prisma.mitra.update({
    where: { id: mitraId },
    data
  });
};

// ========== MECHANIC MANAGEMENT ==========

export const getMechanics = async (mitraId: string) => {
  return prisma.user.findMany({
    where: { managedByMitraId: mitraId, role: 'DRIVER' },
    select: { id: true, name: true, phone: true, createdAt: true }
  });
};

export const addMechanic = async (mitraId: string, data: { name: string, phone: string, password?: string }) => {
  const hashedPassword = await bcrypt.hash(data.password || '123456', 10);
  return prisma.user.create({
    data: {
      name: data.name,
      phone: data.phone,
      password: hashedPassword,
      role: 'DRIVER',
      managedByMitraId: mitraId
    }
  });
};

export const deleteMechanic = async (mitraId: string, mechanicId: string) => {
  return prisma.user.delete({
    where: { id: mechanicId, managedByMitraId: mitraId }
  });
};

export const assignMechanicToOrder = async (mitraId: string, orderId: string, mechanicId: string) => {
  const order = await prisma.order.findFirst({
    where: { id: orderId, mitraId }
  });
  if (!order) throw new Error('Order tidak ditemukan.');

  const mechanic = await prisma.user.findFirst({
    where: { id: mechanicId, managedByMitraId: mitraId, role: 'DRIVER' }
  });
  if (!mechanic) throw new Error('Mekanik tidak valid atau bukan milik bengkel Anda.');

  return prisma.order.update({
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

// ========== PHASE 2: SERVICE WORKFLOW ENGINE ==========

/**
 * Confirm an order (PENDING → CONFIRMED).
 * For SCHEDULE type, sets confirmedAt timestamp.
 */
export const confirmOrder = async (mitraId: string, orderId: string) => {
  const order = await prisma.order.findFirst({
    where: { id: orderId, mitraId, status: { in: ['PENDING'] } },
  });
  if (!order) throw new Error('Order tidak ditemukan atau sudah dikonfirmasi sebelumnya.');

  const updateData: any = {
    status: 'CONFIRMED',
    statusHistory: {
      create: [{ status: 'CONFIRMED', notes: 'Order dikonfirmasi oleh bengkel.' }],
    },
  };

  // Set confirmedAt for all confirmed orders
  updateData.confirmedAt = new Date();

  return prisma.order.update({
    where: { id: orderId },
    data: updateData,
    include: { items: { include: { item: true } }, customer: { select: { name: true, phone: true } } },
  });
};

/**
 * Create jobs for each order item and assign mechanics.
 * Transitions order to IN_PROGRESS if from AWAITING_APPROVAL or WAITING_APPROVAL.
 */
export const createOrderJobs = async (
  mitraId: string,
  orderId: string,
  assignments: { orderItemId: string; mechanicId: string }[]
) => {
  // Validate order belongs to mitra
  const order = await prisma.order.findFirst({
    where: { id: orderId, mitraId },
    include: { items: true },
  });
  if (!order) throw new Error('Order tidak ditemukan atau bukan milik bengkel Anda.');

  // Validate each orderItem and mechanic belong to this mitra
  const jobs: any[] = [];
  for (const assignment of assignments) {
    // Verify orderItem belongs to this order
    const orderItem = await prisma.orderItem.findFirst({
      where: { id: assignment.orderItemId, orderId },
    });
    if (!orderItem) throw new Error(`Item order ${assignment.orderItemId} tidak ditemukan di order ini.`);

    // Verify mechanic is managed by this mitra
    const mechanic = await prisma.user.findFirst({
      where: { id: assignment.mechanicId, managedByMitraId: mitraId, role: 'DRIVER' },
    });
    if (!mechanic) throw new Error(`Mekanik ${assignment.mechanicId} tidak valid atau bukan milik bengkel Anda.`);

    const job = await prisma.job.create({
      data: {
        orderItemId: assignment.orderItemId,
        mechanicId: assignment.mechanicId,
        status: 'TODO',
      },
    });
    jobs.push(job);
  }

  // Transition to IN_PROGRESS if currently AWAITING_APPROVAL or WAITING_APPROVAL
  if (order.status === 'AWAITING_APPROVAL' || order.status === 'WAITING_APPROVAL') {
    await prisma.order.update({
      where: { id: orderId },
      data: {
        status: 'IN_PROGRESS',
        statusHistory: {
          create: [{ status: 'IN_PROGRESS', notes: 'Job dibuat dan pengerjaan dimulai.' }],
        },
      },
    });

    // Set startedAt on all created jobs
    await prisma.job.updateMany({
      where: { orderItem: { orderId }, startedAt: null },
      data: { startedAt: new Date() },
    });
  }

  return jobs;
};

/**
 * Update a job's status (TODO → IN_PROGRESS → DONE).
 * Sets timestamps and if all jobs for the order are DONE, transitions the order.
 */
export const updateJobStatus = async (
  mitraId: string,
  jobId: string,
  status: 'TODO' | 'IN_PROGRESS' | 'DONE',
  notes?: string
) => {
  // Find the job and verify ownership through order → mitra
  const job = await prisma.job.findUnique({
    where: { id: jobId },
    include: {
      orderItem: {
        include: {
          order: { select: { id: true, mitraId: true, status: true, serviceType: true } },
        },
      },
    },
  });

  if (!job) throw new Error('Job tidak ditemukan.');
  const jobOrder = (job as any).orderItem?.order;
  if (!jobOrder || jobOrder.mitraId !== mitraId) {
    throw new Error('Anda tidak memiliki akses ke job ini.');
  }

  // Validate job status transition
  if (job.status === 'DONE') throw new Error('Job sudah selesai, tidak dapat diubah.');
  if (status === 'TODO' && job.status !== 'TODO') throw new Error('Tidak dapat mengembalikan job ke TODO.');

  const updateData: any = { status, notes };

  if (status === 'IN_PROGRESS' && !job.startedAt) {
    updateData.startedAt = new Date();
  }
  if (status === 'DONE') {
    updateData.completedAt = new Date();
  }

  const updatedJob = await prisma.job.update({
    where: { id: jobId },
    data: updateData,
  });

  // Check if all jobs for this order are DONE
  if (status === 'DONE') {
    const orderId = jobOrder.id;
    const incompleteJobs = await prisma.job.count({
      where: {
        orderItem: { orderId },
        status: { not: 'DONE' },
      },
    });

    if (incompleteJobs === 0) {
      // All jobs done — auto-transition order to COMPLETED
      await prisma.order.update({
        where: { id: orderId },
        data: {
          status: 'COMPLETED',
          statusHistory: {
            create: [{ status: 'COMPLETED', notes: 'Semua pekerjaan telah selesai.' }],
          },
        },
      });
    }
  }

  return updatedJob;
};

/**
 * Get all jobs for an order.
 */
export const getOrderJobs = async (mitraId: string, orderId: string) => {
  // Validate ownership
  const order = await prisma.order.findFirst({
    where: { id: orderId, mitraId },
    select: { id: true },
  });
  if (!order) throw new Error('Order tidak ditemukan atau bukan milik bengkel Anda.');

  return prisma.job.findMany({
    where: { orderItem: { orderId } },
    include: {
      mechanic: { select: { id: true, name: true, phone: true } },
      orderItem: { include: { item: true } },
    },
    orderBy: { orderItem: { item: { name: 'asc' } } },
  });
};

/**
 * Mark motorcycle as received at workshop.
 * Transitions AT_MITRA → RECEIVED_AT_WORKSHOP.
 */
export const markReceived = async (mitraId: string, orderId: string) => {
  const order = await prisma.order.findFirst({
    where: { id: orderId, mitraId, status: { in: ['AT_MITRA', 'DRIVER_ASSIGNED', 'CONFIRMED'] } },
  });
  if (!order) throw new Error('Order tidak ditemukan atau motor belum tiba di bengkel.');

  return prisma.order.update({
    where: { id: orderId },
    data: {
      status: 'RECEIVED_AT_WORKSHOP',
      statusHistory: {
        create: [{ status: 'RECEIVED_AT_WORKSHOP', notes: 'Bengkel mengonfirmasi penerimaan motor di workshop.' }],
      },
    },
    include: { items: { include: { item: true } }, customer: { select: { name: true, phone: true } } },
  });
};

/**
 * Start the inspection process.
 * Transitions to INSPECTING from RECEIVED_AT_WORKSHOP or RECEIVED_BY_MITRA.
 */
export const startInspection = async (mitraId: string, orderId: string) => {
  const order = await prisma.order.findFirst({
    where: { id: orderId, mitraId, status: { in: ['RECEIVED_AT_WORKSHOP', 'RECEIVED_BY_MITRA'] } },
  });
  if (!order) throw new Error('Order tidak ditemukan atau motor belum diterima bengkel.');

  return prisma.order.update({
    where: { id: orderId },
    data: {
      status: 'INSPECTING',
      statusHistory: {
        create: [{ status: 'INSPECTING', notes: 'Bengkel memulai inspeksi motor.' }],
      },
    },
    include: { items: { include: { item: true } }, customer: { select: { name: true, phone: true } } },
  });
};

/**
 * Complete service — transition to READY_FOR_PICKUP.
 * For DROP_OFF type: validates all jobs done and AFTER photo exists.
 */
export const completeService = async (mitraId: string, orderId: string) => {
  const order = await prisma.order.findFirst({
    where: { id: orderId, mitraId, status: { in: ['COMPLETED', 'IN_PROGRESS'] } },
    include: { items: true },
  });
  if (!order) throw new Error('Order tidak ditemukan atau belum selesai dikerjakan.');

  // Validate all jobs are DONE
  const incompleteJobs = await prisma.job.count({
    where: {
      orderItem: { orderId },
      status: { not: 'DONE' },
    },
  });
  if (incompleteJobs > 0) {
    throw new Error(`Masih ada ${incompleteJobs} pekerjaan yang belum selesai. Selesaikan semua job terlebih dahulu.`);
  }

  // Validate AFTER photo exists
  const afterPhoto = await prisma.orderPhoto.findFirst({
    where: { orderId, type: 'AFTER' },
  });
  if (!afterPhoto) {
    throw new Error('Foto AFTER wajib diupload sebelum menyelesaikan order.');
  }

  return prisma.order.update({
    where: { id: orderId },
    data: {
      status: 'READY_FOR_PICKUP',
      estimatedCompletion: new Date(),
      statusHistory: {
        create: [{ status: 'READY_FOR_PICKUP', notes: 'Servis selesai. Motor siap diambil/diantar.' }],
      },
    },
    include: { items: { include: { item: true } }, customer: { select: { name: true, phone: true } } },
  });
};

/**
 * Assign a driver for pickup or delivery.
 */
export const assignDriver = async (mitraId: string, orderId: string, driverId: string) => {
  const order = await prisma.order.findFirst({
    where: { id: orderId, mitraId },
  });
  if (!order) throw new Error('Order tidak ditemukan atau bukan milik bengkel Anda.');

  // Verify driver exists
  const driver = await prisma.user.findFirst({
    where: { id: driverId, role: 'DRIVER' },
  });
  if (!driver) throw new Error('Driver tidak ditemukan.');

  // Determine target status based on current order status
  let targetStatus = 'DRIVER_ASSIGNED';
  if (order.status === 'COMPLETED' || order.status === 'READY_FOR_PICKUP') {
    targetStatus = 'IN_DELIVERY';
  }

  return prisma.order.update({
    where: { id: orderId },
    data: {
      driverId,
      status: targetStatus as any,
      statusHistory: {
        create: [{
          status: targetStatus as any,
          notes: `Driver ${driver.name} ditugaskan${targetStatus === 'IN_DELIVERY' ? ' untuk pengantaran' : ''} oleh bengkel.`,
        }],
      },
    },
    include: {
      items: { include: { item: true } },
      customer: { select: { name: true, phone: true } },
      driver: { select: { id: true, name: true, phone: true } },
    },
  });
};
