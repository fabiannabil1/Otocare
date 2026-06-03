# 📋 Validasi MVP Otocare — Model Bisnis Digital

Dokumen ini merangkum validasi MVP, rencana payment & revenue model, serta prioritas fitur menggunakan kerangka **MoSCoW**.

---

## 1. Validasi MVP (Minimum Viable Product)

### 1.1 Problem–Solution Fit

| Aspek | Deskripsi |
| :--- | :--- |
| **Problem** | Mahasiswa dan pekerja muda sering mengalami ketidakpastian harga servis motor, praktik *blind maintenance*, dan kesulitan membawa motor ke bengkel di jam sibuk. |
| **Solution** | Platform *managed service* dengan **harga terkunci transparan**, layanan **pick-up & delivery**, dan **approval system** sebelum pengerjaan tambahan. |
| **Target Segment** | Mahasiswa & pekerja muda (usia 18–30 tahun) di area perkotaan padat yang memiliki motor sebagai transportasi utama. |
| **Unique Value Proposition** | *"Servis motor tanpa khawatir harga, tanpa repot antar sendiri, tanpa pekerjaan tersembunyi."* |

### 1.2 Status Implementasi MVP Saat Ini

Berikut adalah pemetaan antara fitur yang dijanjikan di deskripsi MVP vs. yang sudah terimplementasi di codebase:

| Fitur MVP | Status | Bukti Implementasi |
| :--- | :---: | :--- |
| Multi-Role Auth (Customer, Mitra, Driver, Admin) | ✅ Done | `Login.tsx`, `Register.tsx`, role-based middleware |
| Price Transparency Catalog (HET Master Data) | ✅ Done | `MasterData.tsx` (Admin), `ShopDetail.tsx` (Customer) |
| Formulir Booking + Pick-up/Delivery | ✅ Done | `Booking.tsx`, `ServiceType` enum di schema |
| On-Site Service (Panggilan Mekanik) | ✅ Done | `ServiceType.ON_SITE` di Prisma schema |
| Pin Point Lokasi via Peta | ✅ Done | `MapExplore.tsx`, Leaflet.js integration |
| Explore Bengkel Terdekat | ✅ Done | `ExploreMitra.tsx`, `MapExplore.tsx` |
| Nota Estimasi & Jobcard Digital (Mitra) | ✅ Done | `JobDetail.tsx`, `OrderItem` model |
| Approval System (Persetujuan Servis Tambahan) | ✅ Done | `isApproved` field di `OrderItem`, `WAITING_APPROVAL` status |
| Workflow Status Berjenjang | ✅ Done | `OrderStatus` enum (PENDING → ... → FINISHED) |
| Riwayat Servis Digital | ✅ Done | `OrderStatusHistory` model, `History.tsx` |
| Dispatch Management (Admin) | ✅ Done | `OrderManagement.tsx`, driver assignment |
| Garasi Kendaraan Customer | ✅ Done | `Garasi.tsx`, `CustomerVehicle` model |
| Manajemen Mekanik (Mitra) | ✅ Done | `Mechanics.tsx`, relasi `MitraMechanics` |
| Kapasitas Bengkel | ✅ Done | `maxCapacity` & `currentServiceCount` di Mitra |
| Pembayaran Digital Terpusat | ⚠️ Partial | `PaymentTransaction` model ada, tapi belum ada integrasi Payment Gateway |
| WhatsApp Notification Relay | ❌ Belum | Belum ada integrasi WA API / Gateway |
| Driver App / SOP Foto Bukti | ⚠️ Partial | `driver/Dashboard.tsx` ada, tapi fitur upload foto belum |

### 1.3 Asumsi Bisnis yang Divalidasi

| # | Asumsi (Hypothesis) | Metode Validasi | Status |
| :---: | :--- | :--- | :---: |
| H1 | Pelanggan mau membayar lebih (delivery fee) demi kemudahan pick-up/delivery | Booking rate pada MVP launch | 🔄 Perlu diuji |
| H2 | Harga transparan meningkatkan trust & konversi | Perbandingan bounce rate halaman katalog vs. booking | 🔄 Perlu diuji |
| H3 | Bengkel mau bergabung dengan margin terkontrol karena mendapat volume order | Jumlah mitra yang sign-up dalam 1 bulan pertama | 🔄 Perlu diuji |
| H4 | Approval system mengurangi komplain pelanggan | Rasio komplain sebelum vs. sesudah fitur aktif | 🔄 Perlu diuji |
| H5 | Mahasiswa lebih suka cashless payment dibanding tunai | Distribusi metode pembayaran pada 100 transaksi pertama | 🔄 Perlu diuji |

### 1.4 Key Metrics (KPI) untuk Validasi

| Metric | Target (3 Bulan Pertama) | Cara Ukur |
| :--- | :--- | :--- |
| **Monthly Active Users (MAU)** | ≥ 200 users | Analytics dashboard |
| **Booking Conversion Rate** | ≥ 15% dari pengunjung | Total bookings / total visitors |
| **Order Completion Rate** | ≥ 85% | Orders FINISHED / total orders |
| **Mitra Retention Rate** | ≥ 80% bengkel tetap aktif | Active mitra setelah 3 bulan |
| **Customer Satisfaction (CSAT)** | ≥ 4.0 / 5.0 | Survey post-service via WA |
| **Average Order Value (AOV)** | ≥ Rp 100.000 | Total revenue / total orders |
| **Repeat Order Rate** | ≥ 30% customer kembali pesan | Returning customers / total customers |

---

## 2. Payment Model (Rencana Pembayaran)

### 2.1 Arsitektur Pembayaran

```
┌──────────────┐     ┌──────────────────┐     ┌──────────────────┐
│   Customer   │────▶│   OTOCARE Escrow  │────▶│   Mitra Bengkel  │
│  (Pembayar)  │     │  (Rekening Admin) │     │  (Penerima Bagi  │
│              │     │                    │     │     Hasil)       │
└──────────────┘     └──────────────────┘     └──────────────────┘
       │                      │                         │
       ▼                      ▼                         ▼
  QRIS / Transfer       Settlement               Weekly Payout
  E-Wallet (OVO,        T+1 atau T+3             ke Rekening
  GoPay, Dana)                                   Bengkel Mitra
```

### 2.2 Metode Pembayaran yang Didukung

| Metode | Provider | Biaya MDR (est.) | Prioritas |
| :--- | :--- | :--- | :---: |
| **QRIS** | Midtrans / Xendit | 0.7% | 🔴 Must |
| **Transfer Bank (VA)** | Midtrans / Xendit | Rp 4.000/trx | 🔴 Must |
| **E-Wallet** (GoPay, OVO, Dana) | Midtrans | 2% | 🟡 Should |
| **Cash (COD)** | Manual di lapangan | 0% | 🟢 Could |

### 2.3 Alur Pembayaran End-to-End

```
Customer Booking ──▶ Invoice Generated ──▶ Customer Bayar (QRIS/VA)
                                                    │
                                                    ▼
                                          Payment Gateway Callback
                                                    │
                                                    ▼
                                          Status → PAID (otomatis)
                                                    │
                                                    ▼
                                          Servis Dimulai ──▶ Selesai
                                                              │
                                                              ▼
                                                    Settlement ke Admin
                                                              │
                                                              ▼
                                                    Weekly Payout ke Mitra
```

**Catatan Penting:**
- Pada fase MVP, pembayaran menggunakan **QRIS statis** atau **transfer manual** ke rekening admin.
- Integrasi Payment Gateway (Midtrans/Xendit) masuk dalam roadmap fase selanjutnya.
- Semua uang masuk ke rekening sentral Otocare terlebih dahulu (*escrow model*), baru disalurkan ke mitra.

---

## 3. Revenue Model (Model Pendapatan)

### 3.1 Sumber Pendapatan Utama

| # | Revenue Stream | Deskripsi | Estimasi |
| :---: | :--- | :--- | :--- |
| **R1** | 🔧 **Komisi Jasa Servis** | Potongan 15–20% dari setiap biaya jasa servis yang dikerjakan bengkel mitra. | Rp 10.000–30.000/order |
| **R2** | 🛵 **Delivery Fee** | Biaya antar-jemput motor yang dibayarkan customer. 100% masuk ke Otocare, sebagian dialokasikan ke driver. | Rp 15.000–25.000/trip |
| **R3** | 📦 **Margin Suku Cadang** | Selisih harga beli grosir suku cadang vs. HET yang tertera di katalog. | 5–15% dari harga part |
| **R4** | ⭐ **Langganan Premium** *(Future)* | Paket membership bulanan untuk customer loyal (diskon servis, prioritas pick-up, free delivery). | Rp 29.000–49.000/bulan |
| **R5** | 📊 **Mitra Promoted Listing** *(Future)* | Bengkel membayar untuk tampil di urutan teratas pada halaman Explore Bengkel. | Rp 100.000–300.000/bulan |

### 3.2 Simulasi Unit Economics (Per Transaksi)

```
╔══════════════════════════════════════════════════════════════╗
║                  SIMULASI PER ORDER                          ║
╠══════════════════════════════════════════════════════════════╣
║                                                              ║
║  Contoh: Servis Ringan + Ganti Oli                          ║
║                                                              ║
║  Biaya Jasa Servis          :  Rp  65.000                   ║
║  Harga Oli (HET)            :  Rp  65.000                   ║
║  Delivery Fee               :  Rp  15.000                   ║
║  ────────────────────────────────────────                    ║
║  Total Bayar Customer       :  Rp 145.000                   ║
║                                                              ║
║  ═══════════════════════════════════════                     ║
║  DISTRIBUSI PENDAPATAN:                                      ║
║  ────────────────────────────────────────                    ║
║  → Bengkel Mitra (80% jasa) :  Rp  52.000                   ║
║  → Komisi Otocare (20% jasa):  Rp  13.000                   ║
║  → HPP Oli (Beli Grosir)   :  Rp  55.000                   ║
║  → Margin Oli Otocare      :  Rp  10.000                   ║
║  → Driver (dari delivery)  :  Rp  10.000                   ║
║  → Otocare (dari delivery) :  Rp   5.000                   ║
║  ────────────────────────────────────────                    ║
║  GROSS PROFIT OTOCARE      :  Rp  28.000  (19.3%)          ║
║                                                              ║
╚══════════════════════════════════════════════════════════════╝
```

### 3.3 Proyeksi Pendapatan Bulanan

| Skenario | Orders/Bulan | AOV | Gross Revenue | Gross Profit (est. 19%) |
| :--- | :---: | :---: | :---: | :---: |
| **Pesimis** | 100 | Rp 120.000 | Rp 12.000.000 | Rp 2.280.000 |
| **Moderat** | 300 | Rp 145.000 | Rp 43.500.000 | Rp 8.265.000 |
| **Optimis** | 600 | Rp 175.000 | Rp 105.000.000 | Rp 19.950.000 |

---

## 4. MoSCoW Priority Framework

### 🔴 MUST HAVE — Wajib ada untuk MVP launch

Fitur-fitur yang **tanpa ini, produk tidak bisa berjalan** sama sekali.

| # | Fitur | Status | Keterangan |
| :---: | :--- | :---: | :--- |
| M1 | Multi-Role Authentication (Customer, Mitra, Admin, Driver) | ✅ Done | Login & register terpisah per role |
| M2 | Katalog Harga Transparan (Master Data HET) | ✅ Done | Admin kelola harga, customer lihat harga terkunci |
| M3 | Formulir Booking (Pick-up/Delivery + On-Site) | ✅ Done | Input keluhan, lokasi, kendaraan, jadwal |
| M4 | Order Workflow & Status Tracking | ✅ Done | PENDING → PICKING_UP → AT_MITRA → ... → FINISHED |
| M5 | Admin Dispatch (Assign Driver & Mitra) | ✅ Done | Dashboard admin untuk manajemen order |
| M6 | Jobcard Digital (Mitra Dashboard) | ✅ Done | Mitra lihat & kelola pekerjaan masuk |
| M7 | Pembayaran Dasar (QRIS Statis / Transfer Manual) | ⚠️ Partial | Model `PaymentTransaction` ada, perlu QR display |
| M8 | Garasi Kendaraan Customer | ✅ Done | Simpan data motor untuk booking cepat |
| M9 | Approval System (Persetujuan Servis Tambahan) | ✅ Done | `isApproved` flag + status `WAITING_APPROVAL` |

---

### 🟡 SHOULD HAVE — Sangat penting, tapi MVP bisa jalan tanpanya

Fitur yang **meningkatkan pengalaman secara signifikan** dan sebaiknya masuk di iterasi awal.

| # | Fitur | Status | Keterangan |
| :---: | :--- | :---: | :--- |
| S1 | WhatsApp Notification (Status Update ke Customer) | ❌ Belum | Integrasi WA Gateway untuk notifikasi otomatis |
| S2 | Payment Gateway Integration (Midtrans/Xendit) | ❌ Belum | Otomasi verifikasi pembayaran & callback |
| S3 | Upload Foto Bukti (Driver pick-up/delivery) | ❌ Belum | Dokumentasi visual untuk trust customer |
| S4 | Explore Bengkel + Peta Interaktif | ✅ Done | Leaflet.js map, pin point bengkel terdekat |
| S5 | Riwayat Servis Lengkap (Digital Service Record) | ✅ Done | Customer bisa lihat history per kendaraan |
| S6 | Dashboard Statistik Admin (Laporan Pendapatan) | ⚠️ Partial | Dashboard ada, chart perlu pengembangan |
| S7 | Rating & Review Bengkel | ❌ Belum | Customer beri ulasan setelah servis selesai |

---

### 🟢 COULD HAVE — Bagus jika ada, tapi tidak mendesak

Fitur yang **menambah nilai kompetitif** dan bisa dikerjakan jika waktu memungkinkan.

| # | Fitur | Status | Keterangan |
| :---: | :--- | :---: | :--- |
| C1 | Push Notification (In-App / Browser) | ❌ Belum | Alternatif/pelengkap WA notification |
| C2 | Voucher / Promo Code System | ❌ Belum | Diskon untuk customer baru atau repeat order |
| C3 | Driver GPS Real-time Tracking | ❌ Belum | Lacak posisi driver saat pick-up/delivery |
| C4 | Auto-Assign Driver (Nearest Haversine) | ❌ Belum | Otomasi penugasan driver berdasarkan jarak |
| C5 | Multi-Language Support (ID/EN) | ❌ Belum | Ekspansi ke market lebih luas |
| C6 | Chatbot FAQ (Customer Support) | ❌ Belum | Jawab pertanyaan umum tanpa admin manual |
| C7 | Reminder Servis Berkala | ❌ Belum | Notifikasi otomatis jadwal servis rutin |

---

### ⚪ WON'T HAVE (For Now) — Tidak dikerjakan di fase ini

Fitur yang **direncanakan untuk masa depan** tetapi di luar scope MVP.

| # | Fitur | Alasan Ditunda |
| :---: | :--- | :--- |
| W1 | Native Mobile App (Android/iOS) | Web-app cukup untuk validasi awal, hemat development cost |
| W2 | Langganan Premium (Membership) | Butuh basis user aktif dulu sebelum monetisasi subscription |
| W3 | Mitra Promoted Listing (Iklan Bengkel) | Butuh traffic tinggi dulu agar value proposition iklan relevan |
| W4 | Marketplace Suku Cadang (E-Commerce) | Kompleksitas logistik terlalu tinggi untuk fase MVP |
| W5 | Integrasi Asuransi Kendaraan | Butuh kerjasama B2B dan regulasi tambahan |
| W6 | AI-Powered Diagnostics | Butuh dataset besar dan model ML yang reliable |
| W7 | Ekspansi Multi-Kota | Fokus validasi di 1 kota dulu |

---

## 5. Ringkasan MoSCoW Visual

```mermaid
pie title Distribusi Fitur MoSCoW Otocare
    "🔴 MUST HAVE (9 fitur)" : 9
    "🟡 SHOULD HAVE (7 fitur)" : 7
    "🟢 COULD HAVE (7 fitur)" : 7
    "⚪ WON'T HAVE (7 fitur)" : 7
```

### Status Keseluruhan

| Prioritas | Total | ✅ Done | ⚠️ Partial | ❌ Belum |
| :--- | :---: | :---: | :---: | :---: |
| 🔴 MUST HAVE | 9 | 8 | 1 | 0 |
| 🟡 SHOULD HAVE | 7 | 2 | 1 | 4 |
| 🟢 COULD HAVE | 7 | 0 | 0 | 7 |
| ⚪ WON'T HAVE | 7 | — | — | — |
| **TOTAL** | **30** | **10** | **2** | **11** |

> [!IMPORTANT]
> **MVP Readiness: ~89% MUST HAVE selesai.** Platform sudah layak untuk soft-launch terbatas dengan catatan pembayaran masih manual (QRIS statis/transfer). Fokus selanjutnya adalah menyelesaikan SHOULD HAVE (terutama WhatsApp notification & payment gateway) untuk meningkatkan experience sebelum public launch.

---

## 6. Roadmap Eksekusi (Timeline)

| Fase | Periode | Fokus | Fitur Kunci |
| :--- | :--- | :--- | :--- |
| **Fase 1 — MVP Launch** | Bulan 1 | Validasi Problem-Solution Fit | M1–M9 (semua MUST HAVE) |
| **Fase 2 — Enhancement** | Bulan 2–3 | Tingkatkan experience & automasi | S1 (WA), S2 (Payment Gateway), S3 (Foto), S7 (Rating) |
| **Fase 3 — Growth** | Bulan 4–6 | Skalabilitas & retensi | C1–C4 (Push notif, Voucher, GPS, Auto-assign) |
| **Fase 4 — Scale** | Bulan 7+ | Monetisasi lanjutan & ekspansi | W2 (Premium), W3 (Promoted), W7 (Multi-kota) |

---

*Dokumen ini dibuat berdasarkan analisis codebase Otocare dan deskripsi MVP per 13 Mei 2026.*
