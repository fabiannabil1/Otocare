import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'ottocare-secret-key-change-in-production';

export interface AuthPayload {
  id: string;
  role: 'CUSTOMER' | 'ADMIN' | 'DRIVER' | 'MITRA' | 'MECHANIC';
  phone: string;
  mitraId?: string; // Hanya ada jika role MITRA
}

// Extend Express Request
declare global {
  namespace Express {
    interface Request {
      user?: AuthPayload;
    }
  }
}

import prisma from '../lib/prisma';

/**
 * Middleware: Verifikasi JWT Token
 */
export const authenticate = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Token tidak ditemukan. Silakan login.' });
    return;
  }

  try {
    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, JWT_SECRET) as AuthPayload;
    
    console.log(`[AUTH] Token decoded — userId: ${decoded.id}, role: ${decoded.role} — ${req.method} ${req.path}`);
    
    // Validasi apakah user masih ada di database
    const userExists = await prisma.user.findUnique({
      where: { id: decoded.id },
      select: { id: true }
    });

    if (!userExists) {
      console.log(`[AUTH] User ${decoded.id} not found in DB — rejecting`);
      res.status(401).json({ error: 'User tidak ditemukan. Silakan login kembali.' });
      return;
    }

    req.user = decoded;
    next();
  } catch (error) {
    res.status(401).json({ error: 'Token tidak valid atau sudah kadaluarsa.' });
  }
};

/**
 * Middleware: Cek apakah user memiliki role tertentu
 */
export const authorize = (...roles: string[]) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ error: 'Belum terautentikasi.' });
      return;
    }
    if (!roles.includes(req.user.role)) {
      res.status(403).json({ error: 'Anda tidak memiliki akses ke resource ini.' });
      return;
    }
    next();
  };
};

/**
 * Helper: Generate JWT Token
 */
export const generateToken = (payload: AuthPayload): string => {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });
};
