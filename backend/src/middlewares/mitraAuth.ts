import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'ottocare-secret-key-change-in-production';

export interface MitraPayload {
  id: string;
  role: 'MITRA';
  phone: string;
}

/**
 * Middleware: Verifikasi JWT Token khusus Mitra
 * Mitra punya sistem auth terpisah dari User (keamanan lebih tinggi)
 */
export const authenticateMitra = (req: Request, res: Response, next: NextFunction): void => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Token tidak ditemukan. Silakan login.' });
    return;
  }

  try {
    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, JWT_SECRET) as MitraPayload;

    if (decoded.role !== 'MITRA') {
      res.status(403).json({ error: 'Akses ditolak. Bukan akun mitra.' });
      return;
    }

    // Simpan data mitra ke req.user agar bisa diakses di controller
    req.user = decoded as any;
    next();
  } catch (error) {
    res.status(401).json({ error: 'Token tidak valid atau sudah kadaluarsa.' });
  }
};
