# 📊 Business Model Canvas & Value Proposition Canvas — Otocare

Platform servis motor transparan & praktis untuk mahasiswa dan pekerja muda di Jember.

> [!NOTE]
> **Insight Kunci:** Otocare memanfaatkan mekanik/staf dari bengkel mitra sebagai pengemudi antar-jemput kendaraan, sehingga tidak perlu menggaji armada driver terpisah. Ini memangkas *burn rate* secara drastis dan menjadikan model bisnis lebih *lean* di fase MVP.

---

## 1. Value Proposition Canvas (VPC)

### 1.1 Customer Profile

#### 🎯 Customer Jobs (Pekerjaan Pelanggan)

| # | Job | Tipe |
| :---: | :--- | :--- |
| J1 | Memastikan motor dalam kondisi prima agar mobilitas harian (kuliah/kerja) tidak terganggu | Functional |
| J2 | Mengelola perawatan rutin motor (ganti oli, cek rem, tune-up) tanpa mengorbankan waktu produktif | Functional |
| J3 | Mengetahui biaya servis secara pasti sebelum menyerahkan motor ke bengkel | Functional |
| J4 | Merasa aman dan tidak ditipu saat servis motor di bengkel yang tidak dikenal | Emotional |
| J5 | Menjaga nilai jual kembali motor dengan bukti perawatan terdokumentasi | Functional |

#### 😣 Customer Pains (Rasa Sakit Pelanggan)

| # | Pain | Intensitas |
| :---: | :--- | :---: |
| P1 | **"Harga tembak"** — takut menjadi korban manipulasi harga oleh bengkel nakal | 🔴 Tinggi |
| P2 | **Blind maintenance** — bengkel mengganti komponen yang sebenarnya masih baik tanpa konfirmasi | 🔴 Tinggi |
| P3 | **Waktu terbuang** — harus antre berjam-jam di bengkel, mengorbankan waktu kuliah/kerja | 🟡 Sedang |
| P4 | **Tidak punya kenalan bengkel terpercaya** — terutama mahasiswa perantau yang baru di kota | 🟡 Sedang |
| P5 | **Tidak ada bukti servis** — sulit melacak riwayat perawatan saat mau jual motor | 🟢 Rendah |
| P6 | **Ribet logistik** — ingin kemudahan antar-jemput, atau sebaliknya ingin *drop-off* sendiri tanpa biaya | 🟡 Sedang |

#### 😊 Customer Gains (Keuntungan yang Diharapkan)

| # | Gain | Tipe |
| :---: | :--- | :--- |
| G1 | **Kepastian anggaran** — tahu persis berapa biaya servis sebelum motor diservis | Expected |
| G2 | **Peace of mind** — rasa aman dari penipuan dengan adanya dokumentasi visual pengerjaan | Expected |
| G3 | **Fleksibilitas penyerahan** — bisa antar-jemput atau drop-off mandiri sesuai keinginan | Desired |
| G4 | **Riwayat servis terverifikasi** — "rapor" digital yang meningkatkan nilai jual kembali motor | Unexpected |
| G5 | **Bengkel terkurasi** — tidak perlu trial-and-error mencari bengkel bagus | Desired |

---

### 1.2 Value Map

#### 💎 Products & Services (Produk & Layanan)

| # | Produk/Layanan | Menjawab Job |
| :---: | :--- | :---: |
| PS1 | **Web-App Booking** — formulir pemesanan servis minimalis dengan opsi pick-up atau drop-off | J2, J3 |
| PS2 | **Katalog Harga Transparan** — daftar harga jasa & suku cadang terkunci (HET) | J3 |
| PS3 | **Opsi Logistik** — antar-jemput (oleh bengkel) atau drop-off langsung | J2 |
| PS4 | **Dashboard Bengkel Mitra** — jobcard digital & upload dokumentasi visual pengerjaan | J4 |
| PS5 | **Digital Service Record** — riwayat servis lengkap dengan foto/video pendukung | J5 |

#### 💊 Pain Relievers (Pereda Rasa Sakit)

| # | Pain Reliever | Mengatasi Pain |
| :---: | :--- | :---: |
| PR1 | **Harga dikunci mutlak di sistem** — bengkel tidak bisa menaikkan harga secara sepihak | P1 |
| PR2 | **Dokumentasi Visual & Approval** — pengerjaan difoto/divideo dan approval wajib via WA | P2 |
| PR3 | **Fleksibilitas Penyerahan** — motor dijemput langsung, atau drop-off untuk menghemat biaya | P3, P6 |
| PR4 | **Bengkel dikurasi & diverifikasi** — hanya 3-5 bengkel mitra terpilih yang lolos standar kualitas | P4 |
| PR5 | **Notifikasi status berjenjang** — update real-time via WhatsApp di setiap tahap servis | P2, P3 |

#### 🚀 Gain Creators (Pencipta Keuntungan)

| # | Gain Creator | Menciptakan Gain |
| :---: | :--- | :---: |
| GC1 | **HET (Harga Eceran Tertinggi)** terpampang jelas sebelum booking, tanpa biaya tersembunyi | G1 |
| GC2 | **Bukti Visual Otentik** — pelanggan melihat foto/video langsung pengerjaan motornya | G2 |
| GC3 | **Opsi Fleksibel** — mau terima beres (pick-up) atau lebih hemat (drop-off mandiri) | G3 |
| GC4 | **Riwayat servis otomatis tersimpan** beserta dokumentasi visual di database | G4 |
| GC5 | **Halaman Explore Bengkel + Peta** — pelanggan bisa lihat bengkel terdekat yang sudah terkurasi | G5 |

---

### 1.3 VPC Fit Diagram

```
╔══════════════════════════════════════════════════════════════════════════════╗
║                     VALUE PROPOSITION CANVAS — OTOCARE                      ║
╠════════════════════════════════╦═════════════════════════════════════════════╣
║        VALUE MAP               ║          CUSTOMER PROFILE                  ║
╠════════════════════════════════╬═════════════════════════════════════════════╣
║                                ║                                             ║
║  🚀 GAIN CREATORS             ║  😊 GAINS                                   ║
║  ┌─────────────────────────┐  ║  ┌─────────────────────────────────────┐    ║
║  │ • HET transparan        │──╬──│ • Kepastian anggaran                │    ║
║  │ • Admin middleman       │──╬──│ • Peace of mind                     │    ║
║  │ • Pick-up dari kos      │──╬──│ • Hemat waktu                       │    ║
║  │ • Digital service record │──╬──│ • Nilai jual motor terjaga          │    ║
║  │ • Explore bengkel + map │──╬──│ • Bengkel terpercaya                │    ║
║  └─────────────────────────┘  ║  └─────────────────────────────────────┘    ║
║                                ║                                             ║
║  💎 PRODUCTS & SERVICES       ║  🎯 CUSTOMER JOBS                           ║
║  ┌─────────────────────────┐  ║  ┌─────────────────────────────────────┐    ║
║  │ • Web-App Booking       │──╬──│ • Motor prima untuk mobilitas       │    ║
║  │ • Katalog harga HET     │──╬──│ • Perawatan tanpa buang waktu       │    ║
║  │ • Antar-jemput (staf    │──╬──│ • Tahu biaya pasti sebelum servis   │    ║
║  │   bengkel mitra)        │  ║  │ • Rasa aman dari penipuan           │    ║
║  │ • Jobcard digital mitra │──╬──│ • Jaga nilai jual kembali motor     │    ║
║  │ • Riwayat servis digital│  ║  └─────────────────────────────────────┘    ║
║  └─────────────────────────┘  ║                                             ║
║                                ║  😣 PAINS                                   ║
║  💊 PAIN RELIEVERS            ║  ┌─────────────────────────────────────┐    ║
║  ┌─────────────────────────┐  ║  │ 🔴 Harga tembak / manipulasi       │    ║
║  │ • Harga dikunci sistem  │──╬──│ 🔴 Blind maintenance                │    ║
║  │ • Approval system       │──╬──│ 🟡 Waktu terbuang antre             │    ║
║  │ • Pick-up & delivery    │──╬──│ 🟡 Tidak kenal bengkel terpercaya   │    ║
║  │ • Bengkel dikurasi      │──╬──│ 🟡 Ribet bawa motor sendiri         │    ║
║  │ • Notifikasi WA status  │──╬──│ 🟢 Tidak ada bukti servis           │    ║
║  └─────────────────────────┘  ║  └─────────────────────────────────────┘    ║
║                                ║                                             ║
╚════════════════════════════════╩═════════════════════════════════════════════╝
```

---

## 2. Business Model Canvas (BMC)

### 2.1 Canvas Overview

```
╔════════════════════╦════════════════════╦═══════════════════════╦════════════════════╦════════════════════╗
║   KEY PARTNERS     ║  KEY ACTIVITIES    ║  VALUE PROPOSITIONS   ║ CUSTOMER           ║ CUSTOMER           ║
║                    ║                    ║                       ║ RELATIONSHIPS      ║ SEGMENTS           ║
║ • Bengkel UMKM     ║ • Vetting &        ║ • Harga transparan    ║                    ║                    ║
║   kurasi (3-5)     ║   QC bengkel       ║   (HET terkunci)      ║ • WhatsApp         ║ • Mahasiswa        ║
║   + staf antar-    ║ • Dev & maintain   ║ • Pick-up/delivery    ║   personal         ║   (18-25 thn)      ║
║   jemput           ║   platform         ║   oleh staf bengkel   ║ • Notifikasi       ║ • Pekerja muda     ║
║ • Distributor      ║ • Koordinasi       ║ • Approval system     ║   status otomatis  ║   (25-30 thn)      ║
║   suku cadang      ║   jadwal via WA    ║ • Digital service     ║ • Admin sebagai    ║ • Pemilik motor    ║
║   lokal            ║ • Pengawasan       ║   record              ║   middleman        ║   di kota Jember   ║
║ • WA Gateway       ║   standar harga    ║ • Bengkel terkurasi   ║                    ║                    ║
║   provider         ║                    ║                       ║                    ║                    ║
╠════════════════════╬════════════════════╣                       ╠════════════════════╬════════════════════╣
║   KEY RESOURCES    ║                    ║                       ║ CHANNELS           ║                    ║
║                    ║                    ║                       ║                    ║                    ║
║ • Database HET     ║                    ║                       ║ • Web-App portal   ║                    ║
║   terpusat         ║                    ║                       ║ • WhatsApp         ║                    ║
║ • Staf bengkel     ║                    ║                       ║ • Word-of-mouth    ║                    ║
║   mitra (driver)   ║                    ║                       ║   kampus           ║                    ║
║ • Platform web     ║                    ║                       ║ • Instagram &      ║                    ║
║                    ║                    ║                       ║   TikTok lokal     ║                    ║
╠════════════════════╩════════════════════╩═══════════════════════╩════════════════════╩════════════════════╣
║   COST STRUCTURE                                               ║ REVENUE STREAMS                        ║
║                                                                ║                                        ║
║ • Server & hosting (VPS ringan ~Rp 100-300rb/bln)              ║ • Komisi jasa servis (15-20%)          ║
║ • WA Gateway API (~Rp 200-500rb/bln)                           ║ • Bagi hasil delivery fee              ║
║ • Pemasaran lokal kampus Jember (poster, WoM)                  ║ • Margin suku cadang (5-15%)           ║
║ • Domain & SSL (~Rp 150rb/thn)                                 ║ • [Future] Membership premium          ║
║ • Catatan: Biaya driver/bensin = Rp 0 (ditanggung mitra)       ║ • [Future] Promoted listing bengkel    ║
║                                                                ║                                        ║
╚════════════════════════════════════════════════════════════════════════════════════════════════════════════╝
```

---

### 2.2 Penjelasan Detail Setiap Blok BMC

#### 🤝 Key Partners (Mitra Utama)

| # | Partner | Peran | Kontribusi Kritis |
| :---: | :--- | :--- | :--- |
| KP1 | **Bengkel UMKM Kurasi (3-5 bengkel)** | Penyedia jasa servis **sekaligus penyedia staf/montir internal** untuk melakukan antar-jemput kendaraan pelanggan | Kapasitas servis + tenaga logistik |
| KP2 | **Distributor Suku Cadang Lokal** | Suplai suku cadang dengan harga grosir sesuai HET yang disepakati | Supply chain suku cadang |
| KP3 | **Provider WA Gateway** | Layanan API WhatsApp untuk notifikasi otomatis ke pelanggan | Infrastruktur komunikasi |

> [!IMPORTANT]
> **Model *Asset-Light*:** Dengan memanfaatkan staf bengkel mitra sebagai pengemudi antar-jemput, Otocare tidak perlu merekrut, menggaji, atau mengelola armada driver terpisah. Biaya operasional bensin dan kendaraan sepenuhnya menjadi tanggung jawab bengkel mitra, yang di-*reimburse* melalui skema bagi hasil *delivery fee*.

---

#### 🔑 Key Activities (Aktivitas Utama)

| # | Aktivitas | Deskripsi |
| :---: | :--- | :--- |
| KA1 | **Vetting & Quality Control Bengkel** | Seleksi ketat calon bengkel mitra, audit berkala kualitas pengerjaan dan kepatuhan harga HET |
| KA2 | **Pengembangan & Pemeliharaan Platform** | Develop dan maintain web-app (booking, dashboard mitra, dashboard admin), database HET |
| KA3 | **Koordinasi Jadwal Antar-Jemput** | Menjembatani komunikasi antara pelanggan dan staf bengkel mitra via WhatsApp untuk penjadwalan pick-up/delivery |
| KA4 | **Pengawasan Standar Harga** | Memastikan seluruh harga di platform sesuai HET, melakukan update harga berkala sesuai pasar |
| KA5 | **Customer Acquisition** | Promosi lokal di kampus-kampus Jember, program referral mulut ke mulut |

---

#### 🏗️ Key Resources (Sumber Daya Utama)

| # | Resource | Tipe | Deskripsi |
| :---: | :--- | :--- | :--- |
| KR1 | **Database HET Terpusat** | Intellectual | Basis data PostgreSQL berisi master harga suku cadang & jasa yang menjadi "single source of truth" |
| KR2 | **Komitmen Staf Bengkel Mitra** | Human | Tenaga mekanik/montir dari bengkel mitra yang dialokasikan untuk tugas antar-jemput |
| KR3 | **Platform Web (Portal + Admin)** | Technology | Web-app React untuk customer, mitra, dan admin dengan backend Node.js |
| KR4 | **Jaringan Bengkel Terkurasi** | Partnership | 3-5 bengkel yang telah lolos vetting kualitas dan menyetujui skema HET |

---

#### 💎 Value Propositions (Proposisi Nilai)

| # | Value Proposition | Untuk Siapa | Differentiator |
| :---: | :--- | :--- | :--- |
| VP1 | **Price Transparency** — harga dikunci mutlak di aplikasi, tidak bisa dimanipulasi | Customer | Eliminasi "harga tembak" |
| VP2 | **Pick-up & Delivery oleh staf bengkel terpercaya** — motor dijemput langsung oleh montir yang akan mengerjakannya | Customer | Zero effort + trust lebih tinggi |
| VP3 | **Approval System** — tidak ada pekerjaan tambahan tanpa persetujuan eksplisit | Customer | Eliminasi *blind maintenance* |
| VP4 | **Digital Service Record** — "rapor" riwayat servis terverifikasi | Customer | Nilai jual kembali motor meningkat |
| VP5 | **Volume Order Terjamin** — mendapat pelanggan tambahan tanpa biaya marketing sendiri | Bengkel Mitra | Peningkatan utilisasi kapasitas bengkel |
| VP6 | **Sistem Operasional Digital** — jobcard digital, manajemen order otomatis | Bengkel Mitra | Efisiensi operasional bengkel naik |

---

#### 👥 Customer Segments (Segmen Pelanggan)

| Segmen | Karakteristik | Kebutuhan Utama |
| :--- | :--- | :--- |
| **Mahasiswa (18–25 thn)** | Budget terbatas, motor sebagai transportasi utama ke kampus, perantau dari luar kota | Harga pasti, tidak perlu ke bengkel sendiri, bengkel terpercaya |
| **Pekerja Muda (25–30 thn)** | Waktu terbatas, mobilitas tinggi, lebih melek digital | Hemat waktu, servis praktis, catatan perawatan |
| **Bengkel Mitra (B2B)** | Bengkel UMKM di Jember, kapasitas belum penuh, ingin tambah pelanggan | Volume order, sistem manajemen digital |

---

#### 📢 Channels (Saluran)

| # | Channel | Fase | Fungsi |
| :---: | :--- | :--- | :--- |
| CH1 | **Web-App Portal** | Awareness → Purchase | Landing page, katalog harga, booking servis |
| CH2 | **WhatsApp** | Delivery → After-sales | Notifikasi status, approval, customer support |
| CH3 | **Word-of-Mouth Kampus** | Awareness | Promosi organik via teman, komunitas motor kampus |
| CH4 | **Instagram & TikTok Lokal** | Awareness → Evaluation | Konten edukasi motor, testimoni pelanggan, promo |
| CH5 | **Poster/Banner di Area Kos** | Awareness | Menjangkau mahasiswa di lingkungan kos sekitar kampus |

---

#### 💕 Customer Relationships (Hubungan Pelanggan)

| # | Tipe Hubungan | Implementasi |
| :---: | :--- | :--- |
| CR1 | **Personal Assistance** | Admin sebagai middleman komunikasi via WhatsApp — personal & responsif |
| CR2 | **Automated Service** | Notifikasi status otomatis di setiap tahap servis (dijemput → di bengkel → selesai → diantar) |
| CR3 | **Self-Service** | Customer bisa mandiri cek harga, booking, dan lihat riwayat servis via web-app |
| CR4 | **Community** | Grup WhatsApp komunitas pengguna Otocare untuk tips perawatan dan info promo |

---

#### 💰 Revenue Streams (Sumber Pendapatan)

| # | Revenue Stream | Model | Estimasi per Order | Keterangan |
| :---: | :--- | :--- | :--- | :--- |
| RS1 | **Komisi Jasa Servis** | Commission-based (15-20%) | Rp 10.000–30.000 | Potongan dari setiap transaksi jasa yang dikerjakan mitra |
| RS2 | **Bagi Hasil Delivery Fee** | Revenue sharing | Rp 5.000–10.000 | Tarif antar-jemput dibagi antara Otocare dan bengkel mitra yang melakukan penjemputan |
| RS3 | **Margin Suku Cadang** | Markup (5-15%) | Rp 5.000–15.000 | Selisih harga beli grosir vs. HET di katalog |
| RS4 | **Membership Premium** *(Future)* | Subscription | Rp 29.000–49.000/bln | Diskon servis, free delivery, prioritas jadwal |
| RS5 | **Promoted Listing** *(Future)* | Advertising | Rp 100.000–300.000/bln | Bengkel bayar untuk tampil di urutan teratas Explore |

**Skema Bagi Hasil Delivery Fee:**

```
Delivery Fee (dibayar Customer): Rp 15.000
├── → Otocare   : Rp  5.000  (33%)  ← Revenue platform
└── → Bengkel   : Rp 10.000  (67%)  ← Kompensasi staf + bensin
```

---

#### 💸 Cost Structure (Struktur Biaya)

| # | Komponen Biaya | Tipe | Estimasi/Bulan | Keterangan |
| :---: | :--- | :--- | :--- | :--- |
| CS1 | **Server & Hosting (VPS)** | Fixed | Rp 100.000–300.000 | VPS ringan untuk PostgreSQL + Node.js |
| CS2 | **WA Gateway API** | Variable | Rp 200.000–500.000 | Biaya per pesan notifikasi ke pelanggan |
| CS3 | **Domain & SSL** | Fixed | ~Rp 12.500/bln (Rp 150.000/thn) | Domain .id atau .com |
| CS4 | **Pemasaran Lokal** | Variable | Rp 200.000–500.000 | Poster, stiker, promo kampus |
| CS5 | **Biaya Payment Gateway** | Variable | 0.7–2% per transaksi | MDR dari Midtrans/Xendit |
| CS6 | **Operasional Tim** | Fixed | Rp 0 (di MVP) | Dikelola langsung oleh founder |

> [!TIP]
> **Total Fixed Cost MVP: ~Rp 300.000–800.000/bulan** — sangat *lean* karena biaya driver/bensin = Rp 0 (ditanggung mitra dari bagi hasil delivery fee). Break-even point bisa dicapai dengan **~30-40 order/bulan** saja.

**Perhitungan Break-Even:**

```
Fixed Cost bulanan (estimasi)       : Rp 600.000
Avg. Gross Profit per Order         : Rp  20.000
Break-Even Point                    : 600.000 / 20.000 = 30 order/bulan
                                      ≈ 1 order/hari ✅ (sangat achievable)
```

---

## 3. Ringkasan Fit: VPC ↔ BMC

```mermaid
flowchart LR
    subgraph VPC["Value Proposition Canvas"]
        P1["😣 Harga Tembak"]
        P2["😣 Blind Maintenance"]
        P3["😣 Waktu Terbuang"]
        VP1["💎 Harga Transparan HET"]
        VP2["💎 Pick-up by Staf Bengkel"]
        VP3["💎 Approval System"]
    end

    subgraph BMC["Business Model Canvas"]
        KP["🤝 Bengkel Mitra + Staf"]
        KA["🔑 Vetting & Koordinasi"]
        RS["💰 Komisi + Delivery Fee"]
        CS["💸 Ultra-Lean Cost"]
    end

    P1 -->|diatasi oleh| VP1
    P2 -->|diatasi oleh| VP3
    P3 -->|diatasi oleh| VP2

    VP1 -->|dimungkinkan oleh| KA
    VP2 -->|dimungkinkan oleh| KP
    VP3 -->|menghasilkan| RS
    KP -->|menekan| CS
```

---

## 4. Competitive Advantage (Keunggulan Kompetitif)

| Aspek | Bengkel Tradisional | Layanan Sejenis (GoService, dll) | **Otocare** |
| :--- | :--- | :--- | :--- |
| Transparansi Harga | ❌ Harga lisan, bisa berubah | ⚠️ Ada estimasi, tapi bisa berubah | ✅ **HET terkunci di sistem** |
| Antar-Jemput | ❌ Tidak ada | ✅ Ada (driver terpisah) | ✅ **Staf bengkel sendiri** (lebih trust) |
| Perlindungan Blind Maintenance | ❌ Tidak ada | ⚠️ Partial | ✅ **Approval wajib sebelum kerja tambahan** |
| Riwayat Servis Digital | ❌ Nota kertas | ⚠️ Ada tapi minimal | ✅ **Database lengkap per kendaraan** |
| Biaya Operasional Platform | — | 🔴 Tinggi (gaji driver) | ✅ **Ultra-lean (tanpa armada driver)** |
| Lokalisasi | ✅ Lokal | ❌ Terlalu luas, kurang personal | ✅ **Fokus Jember, deep local network** |

---

*Dokumen ini disusun berdasarkan analisis MVP Otocare per 13 Mei 2026.*
*Referensi: [Deskripsi_MVP_Otocare.md](file:///e:/Mata%20Kuliah/Semester%206/Model%20Bisnis%20Digital/App/Deskripsi_MVP_Otocare.md) | [validate.md](file:///e:/Mata%20Kuliah/Semester%206/Model%20Bisnis%20Digital/App/validate.md)*
