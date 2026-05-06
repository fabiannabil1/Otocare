# 🛵 Otocare: Digital Automotive Service Solution

[![Tech Stack](https://img.shields.io/badge/Stack-Node.js%20%7C%20React%20%7C%20PostgreSQL-orange)](https://github.com/fabiannabil1/Otocare)
[![Status](https://img.shields.io/badge/Status-Development-yellow)](https://github.com/fabiannabil1/Otocare)

**Otocare** adalah platform marketplace dan managed service untuk servis motor yang dirancang khusus untuk memberikan **transparansi harga**, **kemudahan logistik (pick-up/delivery)**, dan **perlindungan pelanggan**. Platform ini menghubungkan pemilik kendaraan dengan bengkel mitra terkurasi melalui ekosistem digital yang terintegrasi.

---

## 📑 Struktur Proyek

Proyek ini terbagi menjadi 3 bagian utama yang saling terintegrasi:

### 1. [Backend (API & Database)](./backend)
Pusat logika bisnis dan manajemen data.
- **Tech Stack:** Node.js, Express.js, TypeScript.
- **ORM:** Prisma with PostgreSQL.
- **Fitur Utama:** Role-based access control, pricing engine, geolocation system, dan alur kerja transaksi.

### 2. [Web Portal (Customer, Mitra, & Driver)](./web-portal)
Antarmuka untuk pengguna layanan (Customer), bengkel (Mitra), dan kurir (Driver).
- **Tech Stack:** React, Vite, Vanilla CSS.
- **Fitur Utama:** Katalog harga transparan, booking servis, peta interaktif (Leaflet.js), dan manajemen order mitra.

### 3. [Web Admin (Dashboard Pusat)](./web-admin)
Dashboard khusus untuk tim internal Otocare untuk mengelola seluruh ekosistem.
- **Tech Stack:** React, Vite, Vanilla CSS.
- **Fitur Utama:** Manajemen Master Data (HET), penugasan driver (dispatching), dan monitoring transaksi global.

---

## 🛠 Tech Stack Global

| Layer | Technologies |
|---|---|
| **Frontend** | React 19, Vite, Vanilla CSS, React Router |
| **Backend** | Express 5, TypeScript, Node.js |
| **Database** | PostgreSQL, Prisma ORM |
| **Mapping** | Leaflet.js, OpenStreetMap |
| **Icons** | Lucide React |

---

## 🚀 Fitur Unggulan

- **Price Transparency:** Harga servis dan suku cadang dikunci oleh sistem (HET), menghilangkan praktik "tembak harga".
- **Pick-up & Delivery:** Customer tidak perlu keluar rumah; motor dijemput dan diantar kembali oleh driver.
- **Interactive Geolocation:** Temukan bengkel terdekat secara presisi melalui integrasi peta.
- **Digital Service Record:** Riwayat servis tersimpan rapi untuk menjaga nilai jual kembali kendaraan.
- **Approval System:** Penambahan pengerjaan di bengkel wajib melalui persetujuan customer via sistem.

---

## 🛠 Cara Menjalankan

### Persyaratan
- Node.js (v18+)
- PostgreSQL Database
- NPM / Yarn

### Langkah Instalasi

1. **Clone Repository**
   ```bash
   git clone git@github.com:fabiannabil1/Otocare.git
   cd Otocare
   ```

2. **Setup Backend**
   ```bash
   cd backend
   npm install
   # Sesuaikan .env dengan kredensial database Anda
   npx prisma generate
   npm run dev
   ```

3. **Setup Web Portal**
   ```bash
   cd ../web-portal
   npm install
   npm run dev
   ```

4. **Setup Web Admin**
   ```bash
   cd ../web-admin
   npm install
   npm run dev
   ```

---

## 📈 Progres Pengembangan
Detail perkembangan fitur dapat dilihat pada file [progres.md](./progres.md).

---

© 2026 Otocare Team. Built for Digital Business Model Course.
