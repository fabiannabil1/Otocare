# Deskripsi Detail MVP otocare: Platform Servis Motor Transparan & Praktis

## Ringkasan Eksekutif

**otocare** adalah platform layanan servis motor (*service marketplace* & *managed service*) yang dirancang khusus untuk mahasiswa dan pekerja muda. Menekankan pada **transparansi harga**, **kemudahan *pick-up/delivery***, dan **perlindungan pelanggan dari praktik *blind maintenance***, platform ini mengeliminasi kekhawatiran pelanggan akan harga yang tidak wajar dan proses servis yang merepotkan.

Pada fase Minimum Viable Product (MVP) ini, otocare berfokus pada validasi bisnis inti dengan pendekatan **"Manual di belakang, otomatis di depan"**. Sistem berjalan dengan database **PostgreSQL** yang andal dan memanfaatkan otomasi **WhatsApp** sebagai saluran komunikasi utama ke pelanggan dan operasional.

---

## 👥 1. Sisi Pelanggan (Mahasiswa & Pekerja Muda)

*Berbasis Web-App Sederhana*

Fokus utama untuk pelanggan adalah kemudahan akses dan jaminan harga pasti tanpa perlu menginstal aplikasi berat.

* **Price Transparency Catalog (Katalog Harga Transparan):**
    Antarmuka web yang menyajikan daftar layanan servis (misal: servis ringan, ganti oli, ganti kampas rem). Pelanggan dapat langsung melihat harga yang **telah dikunci mutlak oleh sistem**. Tidak ada negosiasi atau harga tersembunyi, yang langsung membangun kepercayaan (*trust*) sejak awal.
* **Formulir Booking (Pick-up/Delivery & Drop-off):**
    Formulir pemesanan yang minimalis dan langsung pada intinya. Pelanggan cukup memasukkan:
  * Nama & No. WhatsApp
  * Alamat asal (kos/kampus/kantor)
  * Plat nomor & tipe motor
  * Keluhan awal motor
  * Pilihan metode penyerahan: dijemput (*pick-up*) atau diantar sendiri oleh pelanggan (*drop-off*) ke bengkel terdekat.
* **Pembayaran Digital Terpusat (Cashless):**
    Menghindari kecurangan di lapangan, seluruh pembayaran dilakukan secara terpusat ke rekening admin otocare (melalui QRIS Statis atau Transfer Bank). Uang tidak diserahkan ke mekanik di lapangan, sehingga transparansi harga terjamin penuh.

---

## 💬 2. Sisi Komunikasi & Keamanan

*Menggunakan Integrasi WhatsApp sebagai Pengganti Fitur Kompleks*

Untuk MVP, pelacakan (*tracking*) via GPS dan aplikasi yang rumit digantikan dengan notifikasi WhatsApp yang personal dan tepat waktu.

* **Pembaruan Status Visual Berjenjang:**
    Sistem secara otomatis mengirimkan pesan WhatsApp ke pelanggan pada titik-titik krusial perjalanan servis, contohnya:
    1. *"Motor sedang dijemput"* (disertai foto dari driver).
    2. *"Motor sudah tiba di bengkel."*
    3. *"Servis selesai, motor sedang diantar kembali."*
* **Sistem Persetujuan Servis (Approval System):**
    Fitur perlindungan mutlak dari praktik *blind maintenance*. Jika bengkel menemukan kerusakan tambahan setelah motor dibongkar, pelanggan akan menerima pesan rincian biaya baru via WhatsApp. Pekerjaan tambahan **hanya** bisa dilakukan jika pelanggan membalas **"SETUJU"**.

---

## 🔧 3. Sisi Mitra Bengkel (3-5 Bengkel Kurasi)

*Berbasis Dasbor Web UMKM Sederhana*

Bengkel tidak dibebani aplikasi yang rumit. Fokus mereka adalah melihat tugas dan melaporkan hasil kerja.

* **Nota Estimasi & Jobcard Digital:**
    Dasbor sangat sederhana bagi bengkel untuk melihat keluhan pelanggan dan daftar pengerjaan. Saat bengkel memasukkan item servis atau suku cadang tambahan, **harganya otomatis terkunci mengikuti Master Data otocare**, sehingga bengkel tidak dapat menaikkan harga secara sepihak.
* **Dokumentasi Visual Servis (Transparansi Mutlak):**
    Sistem mewajibkan bengkel untuk mengunggah foto/video sebagai bukti (kondisi komponen sebelum diganti, proses pengerjaan, dan suku cadang bekas). Dokumentasi ini tersimpan di sistem dan dapat dilihat pelanggan, mengeliminasi kecurigaan penipuan.
* **Riwayat Servis Digital (Digital Service Record):**
    Sistem yang secara otomatis mencatat setiap komponen yang diperbaiki dan suku cadang yang diganti dalam database PostgreSQL. Ini menciptakan rekam jejak yang nantinya sangat berguna untuk mempertahankan nilai jual kembali kendaraan bekas pelanggan.

---

## ⚙️ 4. Sisi Internal / Admin (Sistem Kontrol Utama)

*Berbasis Dasbor Admin dengan Database PostgreSQL*

Sebagai *central control* (otak dari MVP), Admin mengatur alur dari awal hingga akhir, menjaga standar layanan tetap tinggi.

* **Mesin Transparansi Harga (Master Data):**
    Basis data pusat berbasis **PostgreSQL** yang mengunci seluruh Harga Eceran Tertinggi (HET) suku cadang (seperti oli, busi, ban) dan tarif jasa dari 3-5 bengkel mitra.
* **Sistem Penugasan (Dispatch Management):**
    Dasbor sentral untuk admin mengatur alur logistik. Admin menugaskan driver untuk mengambil motor pelanggan dan mendistribusikan order ke bengkel mitra yang ketersediaannya sedang kosong (kapasitas tersedia).
* **WhatsApp Relay (Middleman):**
    Admin (atau sistem) bertindak sebagai perantara komunikasi. Bengkel tidak berkomunikasi langsung dengan pelanggan. Penambahan harga dari bengkel dikirimkan ke sistem Admin, lalu diteruskan ke pelanggan, memastikan Admin tetap memiliki kontrol penuh atas proses transaksi.

---

## 🛵 5. Sisi Driver / Kurir

*Tanpa Aplikasi Khusus, Berbasis WhatsApp & SOP*

* **Alur Operasional Praktis:**
    Driver cukup menggunakan WhatsApp untuk menerima tugas *pick-up/delivery* dari Admin. Mereka diwajibkan mengambil foto bukti penjemputan dan pengantaran, lalu mengirimkannya via WhatsApp untuk diteruskan ke pelanggan.

---

## 🏗️ Arsitektur MVP (Dengan PostgreSQL)

Mengingat transisi dari Google Sheets ke **PostgreSQL**, arsitekturnya menjadi lebih solid namun tetap ringan:

* **Frontend:** Web App sederhana (HTML/CSS/JS, atau framework seperti Vue/React/Svelte/Flutter Web).
* **Backend:** Node.js / PHP (ringan dan mudah di-hosting).
* **Database:** PostgreSQL (Ideal untuk relasi antara `users`, `orders`, `bengkel`, `drivers`, dan `master_data_parts_services`).
* **Integrasi Pihak Ketiga:** WhatsApp Web JS atau layanan pihak ketiga pendukung WA Gateway.
