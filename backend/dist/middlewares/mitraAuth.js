"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.authenticateMitra = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const JWT_SECRET = process.env.JWT_SECRET || 'ottocare-secret-key-change-in-production';
/**
 * Middleware: Verifikasi JWT Token khusus Mitra
 * Mitra punya sistem auth terpisah dari User (keamanan lebih tinggi)
 */
const authenticateMitra = (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        res.status(401).json({ error: 'Token tidak ditemukan. Silakan login.' });
        return;
    }
    try {
        const token = authHeader.split(' ')[1];
        const decoded = jsonwebtoken_1.default.verify(token, JWT_SECRET);
        if (decoded.role !== 'MITRA') {
            res.status(403).json({ error: 'Akses ditolak. Bukan akun mitra.' });
            return;
        }
        // Simpan data mitra ke req.user agar bisa diakses di controller
        req.user = decoded;
        next();
    }
    catch (error) {
        res.status(401).json({ error: 'Token tidak valid atau sudah kadaluarsa.' });
    }
};
exports.authenticateMitra = authenticateMitra;
//# sourceMappingURL=mitraAuth.js.map