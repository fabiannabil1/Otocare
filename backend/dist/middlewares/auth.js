"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateToken = exports.authorize = exports.authenticate = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const JWT_SECRET = process.env.JWT_SECRET || 'ottocare-secret-key-change-in-production';
const prisma_1 = __importDefault(require("../lib/prisma"));
/**
 * Middleware: Verifikasi JWT Token
 */
const authenticate = async (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        res.status(401).json({ error: 'Token tidak ditemukan. Silakan login.' });
        return;
    }
    try {
        const token = authHeader.split(' ')[1];
        const decoded = jsonwebtoken_1.default.verify(token, JWT_SECRET);
        // Validasi apakah user masih ada di database
        const userExists = await prisma_1.default.user.findUnique({
            where: { id: decoded.id },
            select: { id: true }
        });
        if (!userExists) {
            res.status(401).json({ error: 'User tidak ditemukan. Silakan login kembali.' });
            return;
        }
        req.user = decoded;
        next();
    }
    catch (error) {
        res.status(401).json({ error: 'Token tidak valid atau sudah kadaluarsa.' });
    }
};
exports.authenticate = authenticate;
/**
 * Middleware: Cek apakah user memiliki role tertentu
 */
const authorize = (...roles) => {
    return (req, res, next) => {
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
exports.authorize = authorize;
/**
 * Helper: Generate JWT Token
 */
const generateToken = (payload) => {
    return jsonwebtoken_1.default.sign(payload, JWT_SECRET, { expiresIn: '7d' });
};
exports.generateToken = generateToken;
//# sourceMappingURL=auth.js.map