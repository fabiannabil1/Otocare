import { Request, Response, NextFunction } from 'express';
export interface MitraPayload {
    id: string;
    role: 'MITRA';
    phone: string;
}
/**
 * Middleware: Verifikasi JWT Token khusus Mitra
 * Mitra punya sistem auth terpisah dari User (keamanan lebih tinggi)
 */
export declare const authenticateMitra: (req: Request, res: Response, next: NextFunction) => void;
//# sourceMappingURL=mitraAuth.d.ts.map