import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

// Routes
import userRoutes from './routes/user.routes';
import mitraRoutes from './routes/mitra.routes';
import adminRoutes from './routes/admin.routes';
import driverRoutes from './routes/driver.routes';
import mechanicRoutes from './routes/mechanic.routes';
import notificationRoutes from './routes/notification.routes';

// Note: Status Engine is used internally by other services,
// no dedicated route file is needed — it's a pure service module.
// Approval and Photo services are consumed via mitra and user route files.

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;

// Middleware Global
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static('public/uploads'));

// Health Check
app.get('/ping', (_req, res) => {
  res.json({ message: 'Pong! Ottocare API is running.', timestamp: new Date() });
});

// API Routes (terpisah per role untuk keamanan)
app.use('/api/v1/user', userRoutes);      // Customer (Mobile App)
app.use('/api/v1/mitra', mitraRoutes);    // Mitra Bengkel (Mobile/Web)
app.use('/api/v1/admin', adminRoutes);    // Admin (Web Dashboard)
app.use('/api/v1/driver', driverRoutes);  // Driver (Mobile App)
app.use('/api/v1/mechanic', mechanicRoutes); // Mechanic (Mobile App)
app.use('/api', notificationRoutes);      // Notifications (shared)

// 404 Handler
app.use((_req, res) => {
  res.status(404).json({ error: 'Endpoint tidak ditemukan.' });
});

// Start Server
app.listen(port, () => {
  console.log(`🚀 Ottocare API running at http://localhost:${port}`);
  console.log(`   ├─ Customer API: /api/v1/user`);
  console.log(`   ├─ Mitra API:    /api/v1/mitra`);
  console.log(`   ├─ Admin API:    /api/v1/admin`);
  console.log(`   └─ Notif API:    /api`);
});
