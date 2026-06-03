import { Request, Response, NextFunction } from 'express';
export interface AuthPayload {
    id: string;
    role: 'CUSTOMER' | 'ADMIN' | 'DRIVER' | 'MITRA';
    phone: string;
    mitraId?: string;
}
declare global {
    namespace Express {
        interface Request {
            user?: AuthPayload;
        }
    }
}
/**
 * Middleware: Verifikasi JWT Token
 */
export declare const authenticate: (req: Request, res: Response, next: NextFunction) => Promise<void>;
/**
 * Middleware: Cek apakah user memiliki role tertentu
 */
export declare const authorize: (...roles: string[]) => (req: Request, res: Response, next: NextFunction) => void;
/**
 * Helper: Generate JWT Token
 */
export declare const generateToken: (payload: AuthPayload) => string;
//# sourceMappingURL=auth.d.ts.map