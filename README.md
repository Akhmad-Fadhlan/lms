# LMS PBL — SMP IDN Boarding School

Platform Learning Management System berbasis **Project-Based Learning (PBL)** untuk SMP IDN Boarding School (Solo, Jonggol, Pamijahan, dan Akhwat). Dirancang responsif untuk tampilan Desktop Web maupun Mobile App Mode (PWA) dengan dukungan Light & Dark Mode.

## Fitur Utama

- **Multi-Kampus & Multi-Role (RBAC)**: Super Admin, Admin Kampus, Guru Pembimbing, dan Siswa dengan isolasi data Row-Level Security (RLS).
- **Manajemen Akademik & Kelas**: Tahun Ajaran, Semester, Mata Pelajaran (IoT, Robotik, Game, Multimedia), Kelas, Promosi Kelas, serta impor data massal dari CSV / Google Sheets.
- **Ruang Project & Builder**: Kurikulum indikator, sub-indikator berbobot, materi multimedia (teks, PDF, YouTube, tautan), dan pengelompokan siswa.
- **Submission & Umpan Balik**: Pengumpulan karya berversi dengan kompresi gambar WebP otomatis di sisi klien, tinjauan guru (Setujui / Minta Revisi), dan notifikasi real-time.
- **Penilaian Rubrik 1–5 & Ekspor Excel**: Kalkulasi bobot otomatis, konversi predikat A–E dan skala 1–5, publikasi nilai ke siswa, serta unduh rekap `.xlsx`.
- **Analitik Progress & Gamifikasi**: Pemantauan ketuntasan per siswa, project, kelas, dan kampus, ditambah level XP, lencana kompetensi, serta progres Micro:bit.
- **Portofolio Siswa**: Pengelolaan sertifikat, kegiatan IDN Mengajar, dan catatan prestasi kompetisi.
- **Studio Rapor A4**: Pratinjau langsung Rapor Digital (skala 1–5 + catatan wali kelas) dan Rapor Project dengan sampul Ikhwan/Akhwat siap cetak A4/PDF.

## Stack Teknologi

- **Frontend & Backend**: Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS v4
- **Database, Auth, Storage & Realtime**: Supabase (PostgreSQL + RLS + Storage WebP)
- **Visualisasi & Ekspor**: Recharts, SheetJS (`xlsx`), Lucide Icons
- **Pengujian**: Vitest

## Menjalankan Secara Lokal

1. Salin berkas lingkungan:
   ```bash
   cp .env.example .env.local
   ```
2. Isi variabel berikut di `.env.local`:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `NEXT_PUBLIC_APP_URL`
3. Instal dependensi dan jalankan server pengembangan:
   ```bash
   npm install
   npm run dev
   ```
4. Jalankan pengujian dan pemeriksaan kualitas:
   ```bash
   npm test
   npm run typecheck
   npm run lint
   npm run build
   ```

## Migrasi Database

Skema PostgreSQL dan kebijakan keamanan RLS tersedia pada direktori [`supabase/migrations`](./supabase/migrations):

1. `0001_schema.sql` — 47 tabel inti, indeks, foreign keys, view `semesters`, dan trigger sinkronisasi progress.
2. `0002_rls_and_storage.sql` — Fungsi otorisasi, kebijakan Row-Level Security, serta 5 bucket Supabase Storage (`avatars`, `materials`, `submissions`, `portfolio`, `rapor-assets`).

## Deploy ke Vercel

1. Hubungkan repositori ini ke proyek baru di Vercel.
2. Atur Environment Variables (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_APP_URL`).
3. Jalankan deploy. Seluruh media unggahan tersimpan di Supabase Storage (bukan di Git) sehingga repositori tetap ringan dan cepat.
