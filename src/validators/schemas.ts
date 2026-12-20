import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().email('Format email tidak valid'),
  password: z.string().min(4, 'Password minimal 4 karakter'),
});

export const campusSchema = z.object({
  kode: z.string().min(2, 'Kode minimal 2 karakter').max(20).toUpperCase(),
  nama: z.string().min(3, 'Nama kampus minimal 3 karakter').max(100),
  alamat: z.string().max(500).optional().default(''),
  email: z.string().email('Format email tidak valid').or(z.literal('')).optional().default(''),
  phone: z.string().max(50).optional().default(''),
  is_active: z.boolean().optional().default(true),
});

export const tahunAjaranSchema = z.object({
  nama: z.string().min(4, 'Contoh: 2026/2027').max(20),
  start_date: z.string().min(8),
  end_date: z.string().min(8),
});

export const semesterSchema = z.object({
  tahun_ajaran_id: z.string().uuid(),
  nama: z.enum(['GANJIL', 'GENAP']),
  start_date: z.string().min(8),
  end_date: z.string().min(8),
});

export const mapelSchema = z.object({
  kode: z.string().min(1).max(20).toUpperCase(),
  nama: z.string().min(2).max(100),
  deskripsi: z.string().max(500).optional().default(''),
});

export const kelasSchema = z.object({
  campus_id: z.string().uuid(),
  tahun_ajaran_id: z.string().uuid(),
  semester_id: z.string().uuid().optional().nullable(),
  nama: z.string().min(2).max(100),
  kode: z.string().max(30).optional().nullable(),
  tingkat: z.coerce.number().int().min(1).max(13),
  kapasitas: z.coerce.number().int().min(1).max(100).default(30),
  ruangan: z.string().max(50).optional().nullable(),
  wali_kelas_id: z.string().uuid().optional().nullable(),
});

export const projectSchema = z.object({
  campus_id: z.string().uuid(),
  kelas_id: z.string().uuid(),
  guru_id: z.string().uuid(),
  mapel_id: z.string().uuid(),
  tahun_ajaran_id: z.string().uuid(),
  semester_id: z.string().uuid().optional().nullable(),
  nama: z.string().min(3, 'Nama project minimal 3 karakter').max(200),
  deskripsi: z.string().max(4000).optional().nullable(),
  jenis_project: z.enum(['DESAIN', 'ROBOTIK', 'IOT', 'GAME', 'WEBSITE', 'LAINNYA']),
  teknologi: z.string().max(255).optional().nullable(),
  kompetensi_siswa: z.string().max(2000).optional().nullable(),
  flyer_url: z.string().max(500).optional().nullable(),
  tanggal_mulai: z.string().min(8),
  tanggal_selesai: z.string().min(8),
  status: z.enum(['DRAFT', 'AKTIF', 'SELESAI', 'ARSIP']).default('DRAFT'),
});

export const indikatorSchema = z.object({
  project_id: z.string().uuid(),
  nama: z.string().min(2).max(200),
  deskripsi: z.string().max(1000).optional().nullable(),
  bobot: z.coerce.number().min(0).max(100),
  urutan: z.coerce.number().int().min(0).default(0),
});

export const subIndikatorSchema = z.object({
  indikator_id: z.string().uuid(),
  nama: z.string().min(2).max(200),
  deskripsi: z.string().max(1000).optional().nullable(),
  bobot: z.coerce.number().min(0).max(100),
  urutan: z.coerce.number().int().min(0).default(0),
});

export const materiSchema = z.object({
  indikator_id: z.string().uuid(),
  tipe: z.enum(['TEXT', 'PDF', 'VIDEO', 'YOUTUBE', 'LINK', 'PPT']),
  judul: z.string().min(2).max(200),
  deskripsi: z.string().max(2000).optional().nullable(),
  konten: z.string().max(10000).optional().nullable(),
  file_url: z.string().max(500).optional().nullable(),
  external_url: z.string().max(500).optional().nullable(),
  is_required: z.boolean().default(true),
  urutan: z.coerce.number().int().min(0).default(0),
});

export const feedbackSchema = z.object({
  submission_id: z.string().uuid(),
  catatan: z.string().min(2, 'Catatan evaluasi wajib diisi').max(3000),
  status: z.enum(['REVISI', 'APPROVED']),
});

export const portfolioSertifikatSchema = z.object({
  semester_id: z.string().uuid().optional().nullable(),
  lingkup: z.enum(['INTERNASIONAL', 'NASIONAL', 'PROVINSI', 'KOTA', 'SEKOLAH', 'LAINNYA']),
  tanggal: z.string().optional().nullable(),
  tema: z.string().min(3, 'Tema sertifikat minimal 3 karakter').max(255),
  gambar_url: z.string().max(500).optional().nullable(),
});

export const portfolioMengajarSchema = z.object({
  semester_id: z.string().uuid().optional().nullable(),
  lokasi: z.string().min(2).max(200),
  tanggal: z.string().optional().nullable(),
  tema: z.string().min(3).max(255),
  jumlah_peserta: z.coerce.number().int().min(0).default(0),
  cerita_siswa: z.string().max(3000).optional().nullable(),
  testimoni_peserta: z.string().max(3000).optional().nullable(),
  foto_1_url: z.string().max(500).optional().nullable(),
  foto_2_url: z.string().max(500).optional().nullable(),
});

export const portfolioKompetisiSchema = z.object({
  semester_id: z.string().uuid().optional().nullable(),
  nama_lomba: z.string().min(3).max(255),
  tingkat: z.enum(['INTERNASIONAL', 'NASIONAL', 'PROVINSI', 'KOTA', 'SEKOLAH', 'LAINNYA']),
  peringkat: z.string().max(100).optional().nullable(),
  tanggal: z.string().optional().nullable(),
  deskripsi: z.string().max(3000).optional().nullable(),
  sertifikat_url: z.string().max(500).optional().nullable(),
});

export const raporCatatanSchema = z.object({
  siswa_id: z.string().uuid(),
  semester_id: z.string().uuid(),
  catatan: z.string().min(5, 'Catatan minimal 5 karakter').max(3000),
});
