"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const dotenv_1 = __importDefault(require("dotenv"));
// Routes
const user_routes_1 = __importDefault(require("./routes/user.routes"));
const mitra_routes_1 = __importDefault(require("./routes/mitra.routes"));
const admin_routes_1 = __importDefault(require("./routes/admin.routes"));
dotenv_1.default.config();
const app = (0, express_1.default)();
const port = process.env.PORT || 3000;
// Middleware Global
app.use((0, cors_1.default)());
app.use(express_1.default.json());
app.use(express_1.default.urlencoded({ extended: true }));
app.use('/uploads', express_1.default.static('public/uploads'));
// Health Check
app.get('/ping', (_req, res) => {
    res.json({ message: 'Pong! Ottocare API is running.', timestamp: new Date() });
});
// API Routes (terpisah per role untuk keamanan)
app.use('/api/v1/user', user_routes_1.default); // Customer (Mobile App)
app.use('/api/v1/mitra', mitra_routes_1.default); // Mitra Bengkel (Mobile/Web)
app.use('/api/v1/admin', admin_routes_1.default); // Admin (Web Dashboard)
// 404 Handler
app.use((_req, res) => {
    res.status(404).json({ error: 'Endpoint tidak ditemukan.' });
});
// Start Server
app.listen(port, () => {
    console.log(`🚀 Ottocare API running at http://localhost:${port}`);
    console.log(`   ├─ Customer API: /api/v1/user`);
    console.log(`   ├─ Mitra API:    /api/v1/mitra`);
    console.log(`   └─ Admin API:    /api/v1/admin`);
});
//# sourceMappingURL=index.js.map