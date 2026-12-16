# Bimbingin.id — Platform Mentoring Akademik

**Bimbingin.id** adalah platform berbasis web yang menghubungkan mahasiswa dengan mentor akademik terverifikasi untuk sesi konsultasi, bimbingan skripsi/tugas akhir, dan diskusi perkuliahan secara terstruktur.

Repositori ini memuat **Aplikasi Utama (React + Supabase)** beserta **Area Demo Interaktif (Vanilla JS)** yang diisolasi pada rute `/preview`.

---

## Fitur Utama

### 1. Aplikasi Produksi (`/`, `/login`, `/app/*`, `/admin`)
Aplikasi utama yang terhubung penuh dengan layanan backend **Supabase** dan **Midtrans**:
* **Autentikasi & Manajemen Role:** Registrasi dan login untuk Mahasiswa, Mentor, serta akses khusus Admin.
* **Pencarian Mentor Terverifikasi:** Pencarian mentor berdasarkan keahlian/jurusan, riwayat pencarian lokal (`bimbingin_search_history`), serta fitur bagikan profil mentor.
* **Pemesanan & Pembayaran:** Pemilihan jadwal/durasi sesi dan integrasi pembayaran melalui Midtrans Snap (dilengkapi mode fallback).
* **Sesi Chat Realtime:** Komunikasi dua arah berbasis Supabase Realtime, penghitung durasi sesi aktif, *auto-expire*, dan perpanjangan durasi sesi berbayar.
* **Manajemen Profil & Pengajuan Mentor:** Pembaruan biodata akademik, unggah foto profil/dokumen ke Supabase Storage, serta kontrol status buka/tutup lapak mentor.
* **Panel Admin:** Verifikasi, penolakan, dan pencabutan status verifikasi calon mentor.

### 2. Demo Interaktif (`/preview`)
Prototype antarmuka baru yang dipasang secara terisolasi menggunakan `iframe` (`public/demo/*`) dan menyimpan state di browser (`localStorage` dengan key `bimbingin_id_state_v1`):
* Alur onboarding lengkap untuk role Mahasiswa, Mentor, dan Admin.
* Simulasi pemilihan slot jadwal mingguan, penerapan kupon diskon, dan metode pembayaran.
* Simulasi chat, lampiran, pesan suara, dan pengatur waktu *video call*.
* Panel admin demo untuk melihat rincian pendapatan, aktivitas mentor, dan simulasi persetujuan dokumen.

---

## Tech Stack

* **Frontend Utama:** React, Vite, Tailwind CSS
* **Frontend Demo:** HTML5, CSS3 (Design Tokens), Vanilla JavaScript
* **Backend & Database:** Supabase (Auth, PostgreSQL, Storage, Realtime, Edge Functions)
* **Payment Gateway:** Midtrans Snap

---

## Struktur Direktori

```text
├── public/
│   ├── demo/                  # Aplikasi frontend demo terisolasi (/preview)
│   │   ├── index.html
│   │   ├── style.css
│   │   ├── script.js
│   │   └── logo.png
│   └── images/
│       └── logo.png           # Aset logo untuk aplikasi utama
├── src/
│   ├── components/            # Layout (Layout, UserLayout) & komponen UI reusable
│   ├── lib/                   # Konfigurasi klien Supabase & helper Midtrans
│   └── pages/                 # Halaman publik, dashboard mahasiswa/mentor, admin, & wrapper Demo
└── supabase/
    └── functions/             # Edge Function untuk transaksi Midtrans
