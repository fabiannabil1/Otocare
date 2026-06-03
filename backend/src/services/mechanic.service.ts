import prisma from '../lib/prisma';

// ============================================================
// MECHANIC PROFILE
// ============================================================

/**
 * Get mechanic profile with User info and managed Mitra info.
 */
export const getMechanicProfile = async (userId: string) => {
  const mechanic = await prisma.user.findFirst({
    where: { id: userId, role: 'MECHANIC' },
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
  if (!mechanic) throw new Error('Mekanik tidak ditemukan.');
  return mechanic;
};

// ============================================================
// MECHANIC JOBS
// ============================================================

/**
 * Get all jobs assigned to this mechanic, optionally filtered by status.
 */
export const getMechanicJobs = async (userId: string, status?: string) => {
  const where: any = { mechanicId: userId };
  if (status) {
    where.status = status;
  }

  return prisma.job.findMany({
    where,
    include: {
      orderItem: {
        include: {
          item: true,
          order: {
            select: {
              id: true,
              ticketId: true,
              status: true,
              serviceType: true,
              complaint: true,
              diagnosis: true,
              customer: { select: { id: true, name: true, phone: true } },
              vehicle: true,
              mitra: { select: { id: true, name: true } },
            },
          },
        },
      },
    },
    orderBy: { startedAt: 'desc' },
  });
};

/**
 * Get the mechanic's current IN_PROGRESS job.
 */
export const getMechanicActiveJob = async (userId: string) => {
  return prisma.job.findFirst({
    where: { mechanicId: userId, status: 'IN_PROGRESS' },
    include: {
      orderItem: {
        include: {
          item: true,
          order: {
            select: {
              id: true,
              ticketId: true,
              status: true,
              serviceType: true,
              complaint: true,
              diagnosis: true,
              customer: { select: { id: true, name: true, phone: true } },
              vehicle: true,
              mitra: { select: { id: true, name: true } },
            },
          },
        },
      },
    },
  });
};

/**
 * Get a single job with full detail: order, orderItem, product info.
 */
export const getJobDetail = async (userId: string, jobId: string) => {
  const job = await prisma.job.findFirst({
    where: { id: jobId, mechanicId: userId },
    include: {
      orderItem: {
        include: {
          item: true,
          order: {
            select: {
              id: true,
              ticketId: true,
              status: true,
              serviceType: true,
              complaint: true,
              diagnosis: true,
              inspectionNotes: true,
              customer: { select: { id: true, name: true, phone: true } },
              vehicle: true,
              mitra: { select: { id: true, name: true } },
            },
          },
        },
      },
    },
  });
  if (!job) throw new Error('Job tidak ditemukan atau bukan milik mekanik ini.');
  return job;
};

// ============================================================
// MECHANIC WORKFLOW ACTIONS
// ============================================================

/**
 * Start a job: TODO → IN_PROGRESS, sets startedAt.
 */
export const startJob = async (userId: string, jobId: string) => {
  const job = await prisma.job.findFirst({
    where: { id: jobId, mechanicId: userId },
    select: { id: true, status: true },
  });
  if (!job) throw new Error('Job tidak ditemukan atau bukan milik mekanik ini.');
  if (job.status !== 'TODO') throw new Error('Job sudah dimulai atau sudah selesai.');

  return prisma.job.update({
    where: { id: jobId },
    data: { status: 'IN_PROGRESS', startedAt: new Date() },
    include: {
      orderItem: {
        include: {
          item: true,
          order: { select: { id: true, ticketId: true, status: true } },
        },
      },
    },
  });
};

/**
 * Complete a job: IN_PROGRESS → DONE, sets completedAt.
 * After marking DONE, checks if all jobs for the same order are DONE.
 * If yes, auto-transitions the order to COMPLETED.
 */
export const completeJob = async (userId: string, jobId: string, notes?: string) => {
  const job = await prisma.job.findFirst({
    where: { id: jobId, mechanicId: userId },
    include: {
      orderItem: {
        select: {
          orderId: true,
          order: { select: { id: true, mitraId: true } },
        },
      },
    },
  });
  if (!job) throw new Error('Job tidak ditemukan atau bukan milik mekanik ini.');
  if (job.status !== 'IN_PROGRESS') throw new Error('Job belum dimulai atau sudah selesai.');

  // Update job to DONE
  const updatedJob = await prisma.job.update({
    where: { id: jobId },
    data: { status: 'DONE', completedAt: new Date(), notes: notes || null },
    include: {
      orderItem: {
        include: {
          item: true,
          order: { select: { id: true, ticketId: true, status: true } },
        },
      },
    },
  });

  // Check if all jobs for the same order are now DONE
  const orderId = job.orderItem.orderId;
  const incompleteJobs = await prisma.job.count({
    where: {
      orderItem: { orderId },
      status: { not: 'DONE' },
    },
  });

  if (incompleteJobs === 0) {
    // All jobs done — auto-transition the order to COMPLETED
    // The mitra side will handle further transitions (READY_FOR_PICKUP, etc.)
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

  return updatedJob;
};
