-- ============================================================================
-- LMS PBL v2 — Supabase PostgreSQL Schema (Migrated from u378913818_lms)
-- 47 Tables + 1 Security-Invoker View + FK Indexes + Progress Triggers
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Shared updated_at trigger function
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE TABLE IF NOT EXISTS public."activity_logs" (
  "id" uuid NOT NULL DEFAULT gen_random_uuid(),
  "user_id" uuid,
  "action" text NOT NULL,
  "entity" text NOT NULL,
  "entity_id" text,
  "old_value" text,
  "new_value" text,
  "ip_address" text,
  "user_agent" text,
  "created_at" timestamptz DEFAULT now(),
  PRIMARY KEY ("id")
);
CREATE INDEX IF NOT EXISTS "activity_logs_idx_user_idx" ON public."activity_logs" ("user_id");
CREATE INDEX IF NOT EXISTS "activity_logs_idx_entity_idx" ON public."activity_logs" ("entity", "entity_id");
CREATE INDEX IF NOT EXISTS "activity_logs_idx_action_idx" ON public."activity_logs" ("action");
CREATE INDEX IF NOT EXISTS "activity_logs_idx_created_at_idx" ON public."activity_logs" ("created_at");

CREATE TABLE IF NOT EXISTS public."badges" (
  "id" uuid NOT NULL DEFAULT gen_random_uuid(),
  "nama" text NOT NULL,
  "icon" text,
  "created_at" timestamptz DEFAULT now(),
  PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS public."campuses" (
  "id" uuid NOT NULL DEFAULT gen_random_uuid(),
  "kode" text NOT NULL,
  "nama" text NOT NULL,
  "alamat" text,
  "email" text,
  "phone" text,
  "is_active" boolean DEFAULT true,
  "created_at" timestamptz DEFAULT now(),
  "updated_at" timestamptz DEFAULT now(),
  PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX IF NOT EXISTS "campuses_kode_uidx" ON public."campuses" ("kode");
CREATE INDEX IF NOT EXISTS "campuses_idx_is_active_idx" ON public."campuses" ("is_active");
DROP TRIGGER IF EXISTS "trg_campuses_updated_at" ON public."campuses";
CREATE TRIGGER "trg_campuses_updated_at" BEFORE UPDATE ON public."campuses" FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE IF NOT EXISTS public."feedback" (
  "id" uuid NOT NULL DEFAULT gen_random_uuid(),
  "submission_id" uuid NOT NULL,
  "guru_id" uuid NOT NULL,
  "catatan" text NOT NULL,
  "status" text NOT NULL DEFAULT 'REVISI' CHECK (status IN ('REVISI','APPROVED')),
  "created_at" timestamptz DEFAULT now(),
  PRIMARY KEY ("id")
);
CREATE INDEX IF NOT EXISTS "feedback_idx_submission_idx" ON public."feedback" ("submission_id");
CREATE INDEX IF NOT EXISTS "feedback_idx_guru_idx" ON public."feedback" ("guru_id");

CREATE TABLE IF NOT EXISTS public."guru" (
  "id" uuid NOT NULL DEFAULT gen_random_uuid(),
  "user_id" uuid NOT NULL,
  "nip" text,
  "phone" text,
  "gender" text,
  "signature_drive_url" text,
  "created_at" timestamptz DEFAULT now(),
  PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX IF NOT EXISTS "guru_user_id_uidx" ON public."guru" ("user_id");
CREATE UNIQUE INDEX IF NOT EXISTS "guru_nip_uidx" ON public."guru" ("nip");
CREATE INDEX IF NOT EXISTS "guru_idx_user_id_idx" ON public."guru" ("user_id");
CREATE INDEX IF NOT EXISTS "guru_idx_nip_idx" ON public."guru" ("nip");

CREATE TABLE IF NOT EXISTS public."guru_mapel_kelas" (
  "id" uuid NOT NULL DEFAULT gen_random_uuid(),
  "guru_id" uuid NOT NULL,
  "kelas_id" uuid NOT NULL,
  "mapel_id" uuid NOT NULL,
  "semester_id" uuid NOT NULL,
  "tahun_ajaran_id" uuid NOT NULL,
  "created_at" timestamptz DEFAULT now(),
  PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX IF NOT EXISTS "guru_mapel_kelas_unique_mapping_uidx" ON public."guru_mapel_kelas" ("guru_id", "kelas_id", "mapel_id", "semester_id", "tahun_ajaran_id");
CREATE INDEX IF NOT EXISTS "guru_mapel_kelas_tahun_ajaran_id_idx" ON public."guru_mapel_kelas" ("tahun_ajaran_id");
CREATE INDEX IF NOT EXISTS "guru_mapel_kelas_idx_guru_idx" ON public."guru_mapel_kelas" ("guru_id");
CREATE INDEX IF NOT EXISTS "guru_mapel_kelas_idx_kelas_idx" ON public."guru_mapel_kelas" ("kelas_id");
CREATE INDEX IF NOT EXISTS "guru_mapel_kelas_idx_mapel_idx" ON public."guru_mapel_kelas" ("mapel_id");
CREATE INDEX IF NOT EXISTS "guru_mapel_kelas_idx_semester_idx" ON public."guru_mapel_kelas" ("semester_id");

CREATE TABLE IF NOT EXISTS public."kelas" (
  "id" uuid NOT NULL DEFAULT gen_random_uuid(),
  "campus_id" uuid NOT NULL,
  "tahun_ajaran_id" uuid NOT NULL,
  "semester_id" uuid,
  "nama" text NOT NULL,
  "kode" text,
  "tingkat" integer NOT NULL,
  "kapasitas" integer NOT NULL DEFAULT 30,
  "ruangan" text,
  "wali_kelas_id" uuid,
  "is_active" boolean NOT NULL DEFAULT true,
  "created_at" timestamptz DEFAULT now(),
  "updated_at" timestamptz DEFAULT now(),
  PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX IF NOT EXISTS "kelas_unique_kelas_uidx" ON public."kelas" ("campus_id", "tahun_ajaran_id", "nama");
CREATE UNIQUE INDEX IF NOT EXISTS "kelas_uq_kelas_kode_campus_uidx" ON public."kelas" ("kode", "campus_id");
CREATE INDEX IF NOT EXISTS "kelas_idx_campus_idx" ON public."kelas" ("campus_id");
CREATE INDEX IF NOT EXISTS "kelas_idx_tahun_ajaran_idx" ON public."kelas" ("tahun_ajaran_id");
CREATE INDEX IF NOT EXISTS "kelas_idx_tingkat_idx" ON public."kelas" ("tingkat");
CREATE INDEX IF NOT EXISTS "kelas_fk_kelas_semester_idx" ON public."kelas" ("semester_id");
CREATE INDEX IF NOT EXISTS "kelas_kelas_ibfk_3_idx" ON public."kelas" ("wali_kelas_id");
DROP TRIGGER IF EXISTS "trg_kelas_updated_at" ON public."kelas";
CREATE TRIGGER "trg_kelas_updated_at" BEFORE UPDATE ON public."kelas" FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE IF NOT EXISTS public."kelas_guru" (
  "id" uuid NOT NULL DEFAULT gen_random_uuid(),
  "kelas_id" uuid NOT NULL,
  "user_id" uuid NOT NULL,
  "created_at" timestamptz DEFAULT now(),
  PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX IF NOT EXISTS "kelas_guru_uq_kelas_guru_uidx" ON public."kelas_guru" ("kelas_id", "user_id");
CREATE INDEX IF NOT EXISTS "kelas_guru_idx_kelas_guru_kelas_idx" ON public."kelas_guru" ("kelas_id");
CREATE INDEX IF NOT EXISTS "kelas_guru_idx_kelas_guru_user_idx" ON public."kelas_guru" ("user_id");

CREATE TABLE IF NOT EXISTS public."kelas_siswa" (
  "id" uuid NOT NULL DEFAULT gen_random_uuid(),
  "user_id" uuid NOT NULL,
  "kelas_id" uuid NOT NULL,
  "tahun_ajaran_id" uuid NOT NULL,
  "status" text DEFAULT 'AKTIF' CHECK (status IN ('AKTIF','LULUS','PINDAH')),
  "created_at" timestamptz DEFAULT now(),
  PRIMARY KEY ("id")
);
CREATE INDEX IF NOT EXISTS "kelas_siswa_idx_siswa_idx" ON public."kelas_siswa" ("user_id");
CREATE INDEX IF NOT EXISTS "kelas_siswa_idx_kelas_idx" ON public."kelas_siswa" ("kelas_id");
CREATE INDEX IF NOT EXISTS "kelas_siswa_idx_tahun_ajaran_idx" ON public."kelas_siswa" ("tahun_ajaran_id");
CREATE INDEX IF NOT EXISTS "kelas_siswa_idx_status_idx" ON public."kelas_siswa" ("status");
CREATE INDEX IF NOT EXISTS "kelas_siswa_idx_siswa_tahun_idx" ON public."kelas_siswa" ("user_id", "tahun_ajaran_id");

CREATE TABLE IF NOT EXISTS public."login_attempts" (
  "id" uuid NOT NULL DEFAULT gen_random_uuid(),
  "email" text NOT NULL,
  "ip_address" text,
  "attempt_count" integer DEFAULT 1,
  "last_attempt" timestamptz DEFAULT now(),
  PRIMARY KEY ("id")
);
CREATE INDEX IF NOT EXISTS "login_attempts_idx_email_idx" ON public."login_attempts" ("email");
CREATE INDEX IF NOT EXISTS "login_attempts_idx_last_attempt_idx" ON public."login_attempts" ("last_attempt");

CREATE TABLE IF NOT EXISTS public."mata_pelajaran" (
  "id" uuid NOT NULL DEFAULT gen_random_uuid(),
  "kode" text NOT NULL,
  "nama" text NOT NULL,
  "deskripsi" text,
  "created_at" timestamptz DEFAULT now(),
  PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX IF NOT EXISTS "mata_pelajaran_kode_uidx" ON public."mata_pelajaran" ("kode");
CREATE INDEX IF NOT EXISTS "mata_pelajaran_idx_kode_idx" ON public."mata_pelajaran" ("kode");

CREATE TABLE IF NOT EXISTS public."microbit_progress" (
  "id" uuid NOT NULL,
  "materi_id" text NOT NULL,
  "siswa_nama" text NOT NULL,
  "completed_at" timestamptz NOT NULL,
  PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX IF NOT EXISTS "microbit_progress_idx_materi_siswa_uidx" ON public."microbit_progress" ("materi_id", "siswa_nama");

CREATE TABLE IF NOT EXISTS public."nilai_project" (
  "id" uuid NOT NULL DEFAULT gen_random_uuid(),
  "project_id" uuid NOT NULL,
  "siswa_id" uuid NOT NULL,
  "nilai_akhir" numeric(5,2),
  "grade" text,
  "status" text NOT NULL DEFAULT 'DRAFT' CHECK (status IN ('DRAFT','PUBLISHED')),
  "published_at" timestamptz,
  "created_at" timestamptz DEFAULT now(),
  "updated_at" timestamptz DEFAULT now(),
  PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX IF NOT EXISTS "nilai_project_unique_nilai_uidx" ON public."nilai_project" ("project_id", "siswa_id");
CREATE INDEX IF NOT EXISTS "nilai_project_idx_project_idx" ON public."nilai_project" ("project_id");
CREATE INDEX IF NOT EXISTS "nilai_project_idx_siswa_idx" ON public."nilai_project" ("siswa_id");
CREATE INDEX IF NOT EXISTS "nilai_project_idx_published_idx" ON public."nilai_project" ("published_at");
DROP TRIGGER IF EXISTS "trg_nilai_project_updated_at" ON public."nilai_project";
CREATE TRIGGER "trg_nilai_project_updated_at" BEFORE UPDATE ON public."nilai_project" FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE IF NOT EXISTS public."notification_queue" (
  "id" uuid NOT NULL DEFAULT gen_random_uuid(),
  "user_id" uuid NOT NULL,
  "payload" text NOT NULL,
  "attempts" integer DEFAULT 0,
  "is_processed" boolean DEFAULT false,
  "created_at" timestamptz DEFAULT now(),
  "processed_at" timestamptz,
  PRIMARY KEY ("id")
);
CREATE INDEX IF NOT EXISTS "notification_queue_idx_is_processed_idx" ON public."notification_queue" ("is_processed");
CREATE INDEX IF NOT EXISTS "notification_queue_idx_attempts_idx" ON public."notification_queue" ("attempts");

CREATE TABLE IF NOT EXISTS public."notifications" (
  "id" uuid NOT NULL DEFAULT gen_random_uuid(),
  "user_id" uuid NOT NULL,
  "title" text NOT NULL,
  "message" text NOT NULL,
  "type" text NOT NULL,
  "action_url" text,
  "is_read" boolean DEFAULT false,
  "created_at" timestamptz DEFAULT now(),
  PRIMARY KEY ("id")
);
CREATE INDEX IF NOT EXISTS "notifications_idx_user_idx" ON public."notifications" ("user_id");
CREATE INDEX IF NOT EXISTS "notifications_idx_is_read_idx" ON public."notifications" ("is_read");
CREATE INDEX IF NOT EXISTS "notifications_idx_user_read_idx" ON public."notifications" ("user_id", "is_read");
CREATE INDEX IF NOT EXISTS "notifications_idx_created_at_idx" ON public."notifications" ("created_at");

CREATE TABLE IF NOT EXISTS public."parent_accounts" (
  "id" uuid NOT NULL DEFAULT gen_random_uuid(),
  "siswa_id" uuid NOT NULL,
  "nama" text NOT NULL,
  "email" text NOT NULL,
  "created_at" timestamptz DEFAULT now(),
  PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX IF NOT EXISTS "parent_accounts_email_uidx" ON public."parent_accounts" ("email");
CREATE INDEX IF NOT EXISTS "parent_accounts_idx_siswa_idx" ON public."parent_accounts" ("siswa_id");
CREATE INDEX IF NOT EXISTS "parent_accounts_idx_email_idx" ON public."parent_accounts" ("email");

CREATE TABLE IF NOT EXISTS public."password_resets" (
  "id" uuid NOT NULL DEFAULT gen_random_uuid(),
  "email" text NOT NULL,
  "token" text NOT NULL,
  "expires_at" timestamptz NOT NULL,
  "created_at" timestamptz DEFAULT now(),
  PRIMARY KEY ("id")
);
CREATE INDEX IF NOT EXISTS "password_resets_idx_email_idx" ON public."password_resets" ("email");
CREATE INDEX IF NOT EXISTS "password_resets_idx_token_idx" ON public."password_resets" ("token");

CREATE TABLE IF NOT EXISTS public."penilaian" (
  "id" uuid NOT NULL DEFAULT gen_random_uuid(),
  "submission_id" uuid NOT NULL,
  "sub_indikator_id" uuid NOT NULL,
  "guru_id" uuid NOT NULL,
  "skor" numeric(5,2) NOT NULL,
  "catatan" text,
  "created_at" timestamptz DEFAULT now(),
  "updated_at" timestamptz DEFAULT now(),
  PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX IF NOT EXISTS "penilaian_unique_penilaian_uidx" ON public."penilaian" ("submission_id", "sub_indikator_id");
CREATE INDEX IF NOT EXISTS "penilaian_idx_submission_idx" ON public."penilaian" ("submission_id");
CREATE INDEX IF NOT EXISTS "penilaian_idx_sub_indikator_idx" ON public."penilaian" ("sub_indikator_id");
CREATE INDEX IF NOT EXISTS "penilaian_idx_guru_idx" ON public."penilaian" ("guru_id");
DROP TRIGGER IF EXISTS "trg_penilaian_updated_at" ON public."penilaian";
CREATE TRIGGER "trg_penilaian_updated_at" BEFORE UPDATE ON public."penilaian" FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE IF NOT EXISTS public."progress_project" (
  "id" uuid NOT NULL DEFAULT gen_random_uuid(),
  "project_id" uuid NOT NULL,
  "siswa_id" uuid NOT NULL,
  "campus_id" uuid NOT NULL,
  "kelas_id" uuid NOT NULL,
  "total_sub_indikator" integer NOT NULL DEFAULT 0,
  "completed_sub_indikator" integer NOT NULL DEFAULT 0,
  "progress_percentage" numeric(5,2) NOT NULL DEFAULT 0.00,
  "last_assessment_at" timestamptz,
  "created_at" timestamptz DEFAULT now(),
  "updated_at" timestamptz DEFAULT now(),
  PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX IF NOT EXISTS "progress_project_idx_project_siswa_uidx" ON public."progress_project" ("project_id", "siswa_id");
CREATE INDEX IF NOT EXISTS "progress_project_fk_progress_siswa_idx" ON public."progress_project" ("siswa_id");
CREATE INDEX IF NOT EXISTS "progress_project_fk_progress_campus_idx" ON public."progress_project" ("campus_id");
CREATE INDEX IF NOT EXISTS "progress_project_fk_progress_kelas_idx" ON public."progress_project" ("kelas_id");
DROP TRIGGER IF EXISTS "trg_progress_project_updated_at" ON public."progress_project";
CREATE TRIGGER "trg_progress_project_updated_at" BEFORE UPDATE ON public."progress_project" FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE IF NOT EXISTS public."project_indikator" (
  "id" uuid NOT NULL DEFAULT gen_random_uuid(),
  "project_id" uuid NOT NULL,
  "nama" text NOT NULL,
  "deskripsi" text,
  "bobot" numeric(5,2) NOT NULL,
  "urutan" integer NOT NULL DEFAULT 0,
  PRIMARY KEY ("id")
);
CREATE INDEX IF NOT EXISTS "project_indikator_idx_project_idx" ON public."project_indikator" ("project_id");
CREATE INDEX IF NOT EXISTS "project_indikator_idx_urutan_idx" ON public."project_indikator" ("project_id", "urutan");

CREATE TABLE IF NOT EXISTS public."project_materi" (
  "id" uuid NOT NULL,
  "indikator_id" uuid NOT NULL,
  "tipe" text NOT NULL DEFAULT 'TEXT' CHECK (tipe IN ('TEXT','PDF','VIDEO','YOUTUBE','LINK','PPT')),
  "judul" text NOT NULL,
  "deskripsi" text,
  "konten" text,
  "file_url" text,
  "external_url" text,
  "urutan" integer NOT NULL DEFAULT 0,
  "is_required" boolean NOT NULL DEFAULT true,
  "created_at" timestamptz NOT NULL DEFAULT now(),
  "updated_at" timestamptz,
  PRIMARY KEY ("id")
);
CREATE INDEX IF NOT EXISTS "project_materi_idx_project_materi_indikator_idx" ON public."project_materi" ("indikator_id");
CREATE INDEX IF NOT EXISTS "project_materi_idx_project_materi_order_idx" ON public."project_materi" ("indikator_id", "urutan");
DROP TRIGGER IF EXISTS "trg_project_materi_updated_at" ON public."project_materi";
CREATE TRIGGER "trg_project_materi_updated_at" BEFORE UPDATE ON public."project_materi" FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE IF NOT EXISTS public."project_materi_progress" (
  "id" uuid NOT NULL,
  "materi_id" uuid NOT NULL,
  "siswa_id" uuid NOT NULL,
  "opened_at" timestamptz NOT NULL DEFAULT now(),
  "completed_at" timestamptz,
  "last_seen_at" timestamptz,
  "created_at" timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX IF NOT EXISTS "project_materi_progress_uniq_materi_siswa_uidx" ON public."project_materi_progress" ("materi_id", "siswa_id");
CREATE INDEX IF NOT EXISTS "project_materi_progress_idx_materi_progress_siswa_idx" ON public."project_materi_progress" ("siswa_id");
CREATE INDEX IF NOT EXISTS "project_materi_progress_idx_materi_progress_materi_idx" ON public."project_materi_progress" ("materi_id");

CREATE TABLE IF NOT EXISTS public."project_siswa" (
  "id" uuid NOT NULL DEFAULT gen_random_uuid(),
  "project_id" uuid NOT NULL,
  "siswa_id" uuid NOT NULL,
  "status" text DEFAULT 'AKTIF' CHECK (status IN ('AKTIF','DROPPED','COMPLETED')),
  "joined_at" timestamptz DEFAULT now(),
  PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX IF NOT EXISTS "project_siswa_unique_peserta_uidx" ON public."project_siswa" ("project_id", "siswa_id");
CREATE INDEX IF NOT EXISTS "project_siswa_idx_project_idx" ON public."project_siswa" ("project_id");
CREATE INDEX IF NOT EXISTS "project_siswa_idx_siswa_idx" ON public."project_siswa" ("siswa_id");
CREATE INDEX IF NOT EXISTS "project_siswa_idx_status_idx" ON public."project_siswa" ("status");

CREATE TABLE IF NOT EXISTS public."project_sub_indikator" (
  "id" uuid NOT NULL DEFAULT gen_random_uuid(),
  "indikator_id" uuid NOT NULL,
  "nama" text NOT NULL,
  "deskripsi" text,
  "bobot" numeric(5,2) NOT NULL,
  "urutan" integer NOT NULL DEFAULT 0,
  PRIMARY KEY ("id")
);
CREATE INDEX IF NOT EXISTS "project_sub_indikator_idx_indikator_idx" ON public."project_sub_indikator" ("indikator_id");
CREATE INDEX IF NOT EXISTS "project_sub_indikator_idx_urutan_idx" ON public."project_sub_indikator" ("indikator_id", "urutan");

CREATE TABLE IF NOT EXISTS public."project_templates" (
  "id" uuid NOT NULL DEFAULT gen_random_uuid(),
  "nama" text NOT NULL,
  "deskripsi" text,
  "created_by" uuid,
  "created_at" timestamptz DEFAULT now(),
  PRIMARY KEY ("id")
);
CREATE INDEX IF NOT EXISTS "project_templates_idx_created_by_idx" ON public."project_templates" ("created_by");

CREATE TABLE IF NOT EXISTS public."projects" (
  "id" uuid NOT NULL DEFAULT gen_random_uuid(),
  "campus_id" uuid NOT NULL,
  "guru_id" uuid NOT NULL,
  "kelas_id" uuid NOT NULL,
  "mapel_id" uuid NOT NULL,
  "tahun_ajaran_id" uuid NOT NULL,
  "semester_id" uuid,
  "rubrik_id" text,
  "nama" text NOT NULL,
  "deskripsi" text,
  "flyer_url" text,
  "jenis_project" text NOT NULL DEFAULT 'LAINNYA' CHECK (jenis_project IN ('DESAIN','ROBOTIK','IOT','GAME','WEBSITE','LAINNYA')),
  "teknologi" text,
  "kompetensi_siswa" text,
  "tanggal_mulai" date NOT NULL,
  "tanggal_selesai" date NOT NULL,
  "status" text DEFAULT 'DRAFT' CHECK (status IN ('DRAFT','AKTIF','SELESAI','ARSIP')),
  "published_at" timestamptz,
  "created_at" timestamptz DEFAULT now(),
  "updated_at" timestamptz DEFAULT now(),
  PRIMARY KEY ("id")
);
CREATE INDEX IF NOT EXISTS "projects_campus_id_idx" ON public."projects" ("campus_id");
CREATE INDEX IF NOT EXISTS "projects_mapel_id_idx" ON public."projects" ("mapel_id");
CREATE INDEX IF NOT EXISTS "projects_semester_id_idx" ON public."projects" ("semester_id");
CREATE INDEX IF NOT EXISTS "projects_rubrik_id_idx" ON public."projects" ("rubrik_id");
CREATE INDEX IF NOT EXISTS "projects_idx_guru_idx" ON public."projects" ("guru_id");
CREATE INDEX IF NOT EXISTS "projects_idx_kelas_idx" ON public."projects" ("kelas_id");
CREATE INDEX IF NOT EXISTS "projects_idx_status_idx" ON public."projects" ("status");
CREATE INDEX IF NOT EXISTS "projects_idx_tahun_ajaran_idx" ON public."projects" ("tahun_ajaran_id");
CREATE INDEX IF NOT EXISTS "projects_idx_kelas_status_idx" ON public."projects" ("kelas_id", "status");
CREATE INDEX IF NOT EXISTS "projects_idx_guru_status_idx" ON public."projects" ("guru_id", "status");
DROP TRIGGER IF EXISTS "trg_projects_updated_at" ON public."projects";
CREATE TRIGGER "trg_projects_updated_at" BEFORE UPDATE ON public."projects" FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE IF NOT EXISTS public."rapor_catatan" (
  "id" uuid NOT NULL DEFAULT gen_random_uuid(),
  "siswa_id" uuid NOT NULL,
  "semester_id" uuid NOT NULL,
  "guru_id" uuid NOT NULL,
  "catatan" text NOT NULL,
  "created_at" timestamptz DEFAULT now(),
  "updated_at" timestamptz DEFAULT now(),
  PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX IF NOT EXISTS "rapor_catatan_unique_student_semester_note_uidx" ON public."rapor_catatan" ("siswa_id", "semester_id");
CREATE INDEX IF NOT EXISTS "rapor_catatan_semester_id_idx" ON public."rapor_catatan" ("semester_id");
CREATE INDEX IF NOT EXISTS "rapor_catatan_guru_id_idx" ON public."rapor_catatan" ("guru_id");
DROP TRIGGER IF EXISTS "trg_rapor_catatan_updated_at" ON public."rapor_catatan";
CREATE TRIGGER "trg_rapor_catatan_updated_at" BEFORE UPDATE ON public."rapor_catatan" FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE IF NOT EXISTS public."rapor_indikator" (
  "id" uuid NOT NULL DEFAULT gen_random_uuid(),
  "material_id" uuid NOT NULL,
  "kode" text NOT NULL,
  "deskripsi" text NOT NULL,
  "nilai_max" numeric(5,2) DEFAULT 5.00,
  "urutan" integer DEFAULT 1,
  "created_at" timestamptz DEFAULT now(),
  "updated_at" timestamptz DEFAULT now(),
  PRIMARY KEY ("id")
);
CREATE INDEX IF NOT EXISTS "rapor_indikator_material_id_idx" ON public."rapor_indikator" ("material_id");
DROP TRIGGER IF EXISTS "trg_rapor_indikator_updated_at" ON public."rapor_indikator";
CREATE TRIGGER "trg_rapor_indikator_updated_at" BEFORE UPDATE ON public."rapor_indikator" FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE IF NOT EXISTS public."rapor_materi" (
  "id" uuid NOT NULL DEFAULT gen_random_uuid(),
  "judul" text NOT NULL,
  "kode_rapor" text,
  "subject_id" uuid NOT NULL,
  "semester_id" uuid NOT NULL,
  "tingkat_kelas" integer,
  "urutan" integer DEFAULT 1,
  "created_at" timestamptz DEFAULT now(),
  "updated_at" timestamptz DEFAULT now(),
  PRIMARY KEY ("id")
);
CREATE INDEX IF NOT EXISTS "rapor_materi_subject_id_idx" ON public."rapor_materi" ("subject_id");
CREATE INDEX IF NOT EXISTS "rapor_materi_semester_id_idx" ON public."rapor_materi" ("semester_id");
DROP TRIGGER IF EXISTS "trg_rapor_materi_updated_at" ON public."rapor_materi";
CREATE TRIGGER "trg_rapor_materi_updated_at" BEFORE UPDATE ON public."rapor_materi" FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE IF NOT EXISTS public."rapor_nilai" (
  "id" uuid NOT NULL DEFAULT gen_random_uuid(),
  "siswa_id" uuid NOT NULL,
  "semester_id" uuid NOT NULL,
  "indicator_id" uuid NOT NULL,
  "nilai" numeric(5,2) NOT NULL,
  "created_at" timestamptz DEFAULT now(),
  "updated_at" timestamptz DEFAULT now(),
  PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX IF NOT EXISTS "rapor_nilai_unique_student_indicator_uidx" ON public."rapor_nilai" ("siswa_id", "semester_id", "indicator_id");
CREATE INDEX IF NOT EXISTS "rapor_nilai_semester_id_idx" ON public."rapor_nilai" ("semester_id");
CREATE INDEX IF NOT EXISTS "rapor_nilai_indicator_id_idx" ON public."rapor_nilai" ("indicator_id");
DROP TRIGGER IF EXISTS "trg_rapor_nilai_updated_at" ON public."rapor_nilai";
CREATE TRIGGER "trg_rapor_nilai_updated_at" BEFORE UPDATE ON public."rapor_nilai" FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE IF NOT EXISTS public."report_snapshot" (
  "id" uuid NOT NULL DEFAULT gen_random_uuid(),
  "campus_id" uuid NOT NULL,
  "tahun_ajaran_id" uuid NOT NULL,
  "kelas_id" uuid,
  "siswa_id" uuid,
  "project_id" uuid,
  "nilai" numeric(5,2),
  "progress" numeric(5,2),
  "generated_at" timestamptz DEFAULT now(),
  PRIMARY KEY ("id")
);
CREATE INDEX IF NOT EXISTS "report_snapshot_siswa_id_idx" ON public."report_snapshot" ("siswa_id");
CREATE INDEX IF NOT EXISTS "report_snapshot_project_id_idx" ON public."report_snapshot" ("project_id");
CREATE INDEX IF NOT EXISTS "report_snapshot_idx_campus_idx" ON public."report_snapshot" ("campus_id");
CREATE INDEX IF NOT EXISTS "report_snapshot_idx_tahun_ajaran_idx" ON public."report_snapshot" ("tahun_ajaran_id");
CREATE INDEX IF NOT EXISTS "report_snapshot_idx_kelas_idx" ON public."report_snapshot" ("kelas_id");
CREATE INDEX IF NOT EXISTS "report_snapshot_idx_generated_idx" ON public."report_snapshot" ("generated_at");

CREATE TABLE IF NOT EXISTS public."revision_requests" (
  "id" uuid NOT NULL DEFAULT gen_random_uuid(),
  "submission_id" uuid NOT NULL,
  "guru_id" uuid NOT NULL,
  "catatan" text NOT NULL,
  "deadline" date,
  "is_resolved" boolean DEFAULT false,
  "created_at" timestamptz DEFAULT now(),
  PRIMARY KEY ("id")
);
CREATE INDEX IF NOT EXISTS "revision_requests_guru_id_idx" ON public."revision_requests" ("guru_id");
CREATE INDEX IF NOT EXISTS "revision_requests_idx_submission_idx" ON public."revision_requests" ("submission_id");
CREATE INDEX IF NOT EXISTS "revision_requests_idx_is_resolved_idx" ON public."revision_requests" ("is_resolved");

CREATE TABLE IF NOT EXISTS public."roles" (
  "id" bigint NOT NULL,
  "nama" text NOT NULL,
  PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX IF NOT EXISTS "roles_nama_uidx" ON public."roles" ("nama");

CREATE TABLE IF NOT EXISTS public."rubrik_detail" (
  "id" uuid NOT NULL DEFAULT gen_random_uuid(),
  "rubrik_id" text NOT NULL,
  "skor" integer NOT NULL,
  "label" text NOT NULL,
  "deskripsi" text,
  PRIMARY KEY ("id")
);
CREATE INDEX IF NOT EXISTS "rubrik_detail_idx_rubrik_idx" ON public."rubrik_detail" ("rubrik_id");

CREATE TABLE IF NOT EXISTS public."rubrik_penilaian" (
  "id" text NOT NULL DEFAULT gen_random_uuid()::text,
  "nama" text NOT NULL,
  "deskripsi" text,
  "created_at" timestamptz DEFAULT now(),
  PRIMARY KEY ("id")
);
CREATE INDEX IF NOT EXISTS "rubrik_penilaian_idx_nama_idx" ON public."rubrik_penilaian" ("nama");

CREATE TABLE IF NOT EXISTS public."semester" (
  "id" uuid NOT NULL DEFAULT gen_random_uuid(),
  "tahun_ajaran_id" uuid NOT NULL,
  "nama" text NOT NULL CHECK (nama IN ('GANJIL','GENAP')),
  "start_date" date NOT NULL,
  "end_date" date NOT NULL,
  PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX IF NOT EXISTS "semester_unique_semester_uidx" ON public."semester" ("tahun_ajaran_id", "nama");
CREATE INDEX IF NOT EXISTS "semester_idx_tahun_ajaran_idx" ON public."semester" ("tahun_ajaran_id");

CREATE TABLE IF NOT EXISTS public."settings" (
  "id" uuid NOT NULL DEFAULT gen_random_uuid(),
  "key_name" text NOT NULL,
  "value" text,
  "description" text,
  "updated_at" timestamptz DEFAULT now(),
  PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX IF NOT EXISTS "settings_key_name_uidx" ON public."settings" ("key_name");
CREATE INDEX IF NOT EXISTS "settings_idx_key_idx" ON public."settings" ("key_name");
DROP TRIGGER IF EXISTS "trg_settings_updated_at" ON public."settings";
CREATE TRIGGER "trg_settings_updated_at" BEFORE UPDATE ON public."settings" FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE IF NOT EXISTS public."siswa" (
  "id" uuid NOT NULL DEFAULT gen_random_uuid(),
  "user_id" uuid NOT NULL,
  "nis" text,
  "gender" text,
  "birth_date" date,
  "phone" text,
  "photo_url" text,
  "personal_website" text,
  "created_at" timestamptz DEFAULT now(),
  PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX IF NOT EXISTS "siswa_user_id_uidx" ON public."siswa" ("user_id");
CREATE UNIQUE INDEX IF NOT EXISTS "siswa_nis_uidx" ON public."siswa" ("nis");
CREATE INDEX IF NOT EXISTS "siswa_idx_user_id_idx" ON public."siswa" ("user_id");
CREATE INDEX IF NOT EXISTS "siswa_idx_nis_idx" ON public."siswa" ("nis");

CREATE TABLE IF NOT EXISTS public."siswa_kompetisi" (
  "id" uuid NOT NULL,
  "siswa_id" uuid NOT NULL,
  "semester_id" uuid,
  "nama_lomba" text,
  "tingkat" text NOT NULL DEFAULT 'LAINNYA' CHECK (tingkat IN ('INTERNASIONAL','NASIONAL','PROVINSI','KOTA','SEKOLAH','LAINNYA')),
  "peringkat" text,
  "tanggal" date,
  "deskripsi" text,
  "sertifikat_url" text,
  "created_at" timestamptz NOT NULL DEFAULT now(),
  "updated_at" timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY ("id")
);
CREATE INDEX IF NOT EXISTS "siswa_kompetisi_idx_kompetisi_siswa_idx" ON public."siswa_kompetisi" ("siswa_id");
CREATE INDEX IF NOT EXISTS "siswa_kompetisi_idx_kompetisi_semester_idx" ON public."siswa_kompetisi" ("semester_id");
DROP TRIGGER IF EXISTS "trg_siswa_kompetisi_updated_at" ON public."siswa_kompetisi";
CREATE TRIGGER "trg_siswa_kompetisi_updated_at" BEFORE UPDATE ON public."siswa_kompetisi" FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE IF NOT EXISTS public."siswa_mengajar" (
  "id" uuid NOT NULL,
  "siswa_id" uuid NOT NULL,
  "semester_id" uuid,
  "lokasi" text,
  "tanggal" date,
  "tema" text,
  "jumlah_peserta" integer DEFAULT 0,
  "cerita_siswa" text,
  "testimoni_peserta" text,
  "foto_1_url" text,
  "foto_2_url" text,
  "created_at" timestamptz NOT NULL DEFAULT now(),
  "updated_at" timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY ("id")
);
CREATE INDEX IF NOT EXISTS "siswa_mengajar_idx_mengajar_siswa_idx" ON public."siswa_mengajar" ("siswa_id");
CREATE INDEX IF NOT EXISTS "siswa_mengajar_idx_mengajar_semester_idx" ON public."siswa_mengajar" ("semester_id");
DROP TRIGGER IF EXISTS "trg_siswa_mengajar_updated_at" ON public."siswa_mengajar";
CREATE TRIGGER "trg_siswa_mengajar_updated_at" BEFORE UPDATE ON public."siswa_mengajar" FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE IF NOT EXISTS public."siswa_sertifikat" (
  "id" uuid NOT NULL,
  "siswa_id" uuid NOT NULL,
  "semester_id" uuid,
  "lingkup" text NOT NULL DEFAULT 'LAINNYA' CHECK (lingkup IN ('INTERNASIONAL','NASIONAL','PROVINSI','KOTA','SEKOLAH','LAINNYA')),
  "tanggal" date,
  "tema" text,
  "gambar_url" text,
  "created_at" timestamptz NOT NULL DEFAULT now(),
  "updated_at" timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY ("id")
);
CREATE INDEX IF NOT EXISTS "siswa_sertifikat_idx_sertifikat_siswa_idx" ON public."siswa_sertifikat" ("siswa_id");
CREATE INDEX IF NOT EXISTS "siswa_sertifikat_idx_sertifikat_semester_idx" ON public."siswa_sertifikat" ("semester_id");
DROP TRIGGER IF EXISTS "trg_siswa_sertifikat_updated_at" ON public."siswa_sertifikat";
CREATE TRIGGER "trg_siswa_sertifikat_updated_at" BEFORE UPDATE ON public."siswa_sertifikat" FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE IF NOT EXISTS public."student_badges" (
  "id" uuid NOT NULL DEFAULT gen_random_uuid(),
  "badge_id" uuid NOT NULL,
  "siswa_id" uuid NOT NULL,
  "awarded_at" timestamptz DEFAULT now(),
  PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX IF NOT EXISTS "student_badges_unique_student_badge_uidx" ON public."student_badges" ("badge_id", "siswa_id");
CREATE INDEX IF NOT EXISTS "student_badges_siswa_id_idx" ON public."student_badges" ("siswa_id");

CREATE TABLE IF NOT EXISTS public."submission_files" (
  "id" uuid NOT NULL DEFAULT gen_random_uuid(),
  "submission_id" uuid NOT NULL,
  "file_type" text NOT NULL CHECK (file_type IN ('PDF','IMAGE','VIDEO','YOUTUBE','GITHUB','DRIVE')),
  "original_name" text NOT NULL,
  "file_url" text NOT NULL,
  "file_size" bigint,
  "mime_type" text,
  "uploaded_at" timestamptz DEFAULT now(),
  "deleted_at" timestamptz,
  PRIMARY KEY ("id")
);
CREATE INDEX IF NOT EXISTS "submission_files_idx_submission_idx" ON public."submission_files" ("submission_id");
CREATE INDEX IF NOT EXISTS "submission_files_idx_deleted_at_idx" ON public."submission_files" ("deleted_at");

CREATE TABLE IF NOT EXISTS public."submissions" (
  "id" uuid NOT NULL DEFAULT gen_random_uuid(),
  "project_id" uuid NOT NULL,
  "siswa_id" uuid NOT NULL,
  "versi" integer NOT NULL DEFAULT 1,
  "catatan_siswa" text,
  "status" text NOT NULL DEFAULT 'SUBMIT' CHECK (status IN ('BELUM_SUBMIT','SUBMIT','DIREVISI','DINILAI')),
  "submitted_at" timestamptz,
  "created_at" timestamptz DEFAULT now(),
  "updated_at" timestamptz DEFAULT now(),
  PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX IF NOT EXISTS "submissions_unique_submission_version_uidx" ON public."submissions" ("project_id", "siswa_id", "versi");
CREATE INDEX IF NOT EXISTS "submissions_idx_project_idx" ON public."submissions" ("project_id");
CREATE INDEX IF NOT EXISTS "submissions_idx_siswa_idx" ON public."submissions" ("siswa_id");
CREATE INDEX IF NOT EXISTS "submissions_idx_status_idx" ON public."submissions" ("status");
CREATE INDEX IF NOT EXISTS "submissions_idx_project_status_idx" ON public."submissions" ("project_id", "status");
CREATE INDEX IF NOT EXISTS "submissions_idx_siswa_project_idx" ON public."submissions" ("siswa_id", "project_id");
DROP TRIGGER IF EXISTS "trg_submissions_updated_at" ON public."submissions";
CREATE TRIGGER "trg_submissions_updated_at" BEFORE UPDATE ON public."submissions" FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE IF NOT EXISTS public."tahun_ajaran" (
  "id" uuid NOT NULL DEFAULT gen_random_uuid(),
  "nama" text NOT NULL,
  "start_date" date NOT NULL,
  "end_date" date NOT NULL,
  "is_active" boolean DEFAULT false,
  "created_at" timestamptz DEFAULT now(),
  PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX IF NOT EXISTS "tahun_ajaran_nama_uidx" ON public."tahun_ajaran" ("nama");
CREATE INDEX IF NOT EXISTS "tahun_ajaran_idx_is_active_idx" ON public."tahun_ajaran" ("is_active");
CREATE INDEX IF NOT EXISTS "tahun_ajaran_idx_dates_idx" ON public."tahun_ajaran" ("start_date", "end_date");

CREATE TABLE IF NOT EXISTS public."user_sessions" (
  "id" uuid NOT NULL DEFAULT gen_random_uuid(),
  "user_id" uuid NOT NULL,
  "session_token" text NOT NULL,
  "remember_token" text,
  "ip_address" text,
  "user_agent" text,
  "last_activity" timestamptz DEFAULT now(),
  "expires_at" timestamptz NOT NULL,
  "is_active" boolean DEFAULT true,
  "created_at" timestamptz DEFAULT now(),
  PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX IF NOT EXISTS "user_sessions_session_token_uidx" ON public."user_sessions" ("session_token");
CREATE INDEX IF NOT EXISTS "user_sessions_idx_user_id_idx" ON public."user_sessions" ("user_id");
CREATE INDEX IF NOT EXISTS "user_sessions_idx_session_token_idx" ON public."user_sessions" ("session_token");
CREATE INDEX IF NOT EXISTS "user_sessions_idx_expires_at_idx" ON public."user_sessions" ("expires_at");

CREATE TABLE IF NOT EXISTS public."users" (
  "id" uuid NOT NULL DEFAULT gen_random_uuid(),
  "role_id" bigint NOT NULL,
  "campus_id" uuid NOT NULL,
  "nama" text NOT NULL,
  "email" text NOT NULL,
  "password_hash" text NOT NULL,
  "avatar_url" text,
  "last_login" timestamptz,
  "is_active" boolean DEFAULT true,
  "created_at" timestamptz DEFAULT now(),
  "updated_at" timestamptz DEFAULT now(),
  "onboarding_completed" boolean NOT NULL DEFAULT false,
  PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX IF NOT EXISTS "users_email_uidx" ON public."users" ("email");
CREATE INDEX IF NOT EXISTS "users_idx_email_idx" ON public."users" ("email");
CREATE INDEX IF NOT EXISTS "users_idx_role_id_idx" ON public."users" ("role_id");
CREATE INDEX IF NOT EXISTS "users_idx_campus_id_idx" ON public."users" ("campus_id");
CREATE INDEX IF NOT EXISTS "users_idx_is_active_idx" ON public."users" ("is_active");
CREATE INDEX IF NOT EXISTS "users_idx_campus_role_idx" ON public."users" ("campus_id", "role_id");
DROP TRIGGER IF EXISTS "trg_users_updated_at" ON public."users";
CREATE TRIGGER "trg_users_updated_at" BEFORE UPDATE ON public."users" FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ============================================================================
-- Foreign Key Constraints & FK Indexes
-- ============================================================================
ALTER TABLE public."activity_logs" ADD CONSTRAINT "activity_logs_ibfk_1" FOREIGN KEY ("user_id") REFERENCES public."users" ("id") ON DELETE SET NULL;
CREATE INDEX IF NOT EXISTS "idx_activity_logs_user_id_fk" ON public."activity_logs" ("user_id");
ALTER TABLE public."feedback" ADD CONSTRAINT "feedback_ibfk_1" FOREIGN KEY ("submission_id") REFERENCES public."submissions" ("id") ON DELETE CASCADE;
CREATE INDEX IF NOT EXISTS "idx_feedback_submission_id_fk" ON public."feedback" ("submission_id");
ALTER TABLE public."feedback" ADD CONSTRAINT "feedback_ibfk_2" FOREIGN KEY ("guru_id") REFERENCES public."guru" ("id");
CREATE INDEX IF NOT EXISTS "idx_feedback_guru_id_fk" ON public."feedback" ("guru_id");
ALTER TABLE public."guru" ADD CONSTRAINT "guru_ibfk_1" FOREIGN KEY ("user_id") REFERENCES public."users" ("id") ON DELETE CASCADE;
CREATE INDEX IF NOT EXISTS "idx_guru_user_id_fk" ON public."guru" ("user_id");
ALTER TABLE public."guru_mapel_kelas" ADD CONSTRAINT "guru_mapel_kelas_ibfk_1" FOREIGN KEY ("guru_id") REFERENCES public."guru" ("id") ON DELETE CASCADE;
CREATE INDEX IF NOT EXISTS "idx_guru_mapel_kelas_guru_id_fk" ON public."guru_mapel_kelas" ("guru_id");
ALTER TABLE public."guru_mapel_kelas" ADD CONSTRAINT "guru_mapel_kelas_ibfk_2" FOREIGN KEY ("kelas_id") REFERENCES public."kelas" ("id") ON DELETE CASCADE;
CREATE INDEX IF NOT EXISTS "idx_guru_mapel_kelas_kelas_id_fk" ON public."guru_mapel_kelas" ("kelas_id");
ALTER TABLE public."guru_mapel_kelas" ADD CONSTRAINT "guru_mapel_kelas_ibfk_3" FOREIGN KEY ("mapel_id") REFERENCES public."mata_pelajaran" ("id");
CREATE INDEX IF NOT EXISTS "idx_guru_mapel_kelas_mapel_id_fk" ON public."guru_mapel_kelas" ("mapel_id");
ALTER TABLE public."guru_mapel_kelas" ADD CONSTRAINT "guru_mapel_kelas_ibfk_4" FOREIGN KEY ("semester_id") REFERENCES public."semester" ("id");
CREATE INDEX IF NOT EXISTS "idx_guru_mapel_kelas_semester_id_fk" ON public."guru_mapel_kelas" ("semester_id");
ALTER TABLE public."guru_mapel_kelas" ADD CONSTRAINT "guru_mapel_kelas_ibfk_5" FOREIGN KEY ("tahun_ajaran_id") REFERENCES public."tahun_ajaran" ("id");
CREATE INDEX IF NOT EXISTS "idx_guru_mapel_kelas_tahun_ajaran_id_fk" ON public."guru_mapel_kelas" ("tahun_ajaran_id");
ALTER TABLE public."kelas" ADD CONSTRAINT "fk_kelas_semester" FOREIGN KEY ("semester_id") REFERENCES public."semester" ("id") ON DELETE SET NULL ON UPDATE CASCADE;
CREATE INDEX IF NOT EXISTS "idx_kelas_semester_id_fk" ON public."kelas" ("semester_id");
ALTER TABLE public."kelas" ADD CONSTRAINT "kelas_ibfk_1" FOREIGN KEY ("campus_id") REFERENCES public."campuses" ("id");
CREATE INDEX IF NOT EXISTS "idx_kelas_campus_id_fk" ON public."kelas" ("campus_id");
ALTER TABLE public."kelas" ADD CONSTRAINT "kelas_ibfk_2" FOREIGN KEY ("tahun_ajaran_id") REFERENCES public."tahun_ajaran" ("id");
CREATE INDEX IF NOT EXISTS "idx_kelas_tahun_ajaran_id_fk" ON public."kelas" ("tahun_ajaran_id");
ALTER TABLE public."kelas" ADD CONSTRAINT "kelas_ibfk_3" FOREIGN KEY ("wali_kelas_id") REFERENCES public."users" ("id") ON DELETE SET NULL;
CREATE INDEX IF NOT EXISTS "idx_kelas_wali_kelas_id_fk" ON public."kelas" ("wali_kelas_id");
ALTER TABLE public."kelas_guru" ADD CONSTRAINT "fk_kelas_guru_kelas" FOREIGN KEY ("kelas_id") REFERENCES public."kelas" ("id") ON DELETE CASCADE;
CREATE INDEX IF NOT EXISTS "idx_kelas_guru_kelas_id_fk" ON public."kelas_guru" ("kelas_id");
ALTER TABLE public."kelas_guru" ADD CONSTRAINT "fk_kelas_guru_user" FOREIGN KEY ("user_id") REFERENCES public."users" ("id") ON DELETE CASCADE;
CREATE INDEX IF NOT EXISTS "idx_kelas_guru_user_id_fk" ON public."kelas_guru" ("user_id");
ALTER TABLE public."kelas_siswa" ADD CONSTRAINT "fk_kelas_siswa_user" FOREIGN KEY ("user_id") REFERENCES public."users" ("id") ON DELETE CASCADE;
CREATE INDEX IF NOT EXISTS "idx_kelas_siswa_user_id_fk" ON public."kelas_siswa" ("user_id");
ALTER TABLE public."kelas_siswa" ADD CONSTRAINT "kelas_siswa_ibfk_2" FOREIGN KEY ("kelas_id") REFERENCES public."kelas" ("id") ON DELETE CASCADE;
CREATE INDEX IF NOT EXISTS "idx_kelas_siswa_kelas_id_fk" ON public."kelas_siswa" ("kelas_id");
ALTER TABLE public."kelas_siswa" ADD CONSTRAINT "kelas_siswa_ibfk_3" FOREIGN KEY ("tahun_ajaran_id") REFERENCES public."tahun_ajaran" ("id");
CREATE INDEX IF NOT EXISTS "idx_kelas_siswa_tahun_ajaran_id_fk" ON public."kelas_siswa" ("tahun_ajaran_id");
ALTER TABLE public."nilai_project" ADD CONSTRAINT "nilai_project_ibfk_1" FOREIGN KEY ("project_id") REFERENCES public."projects" ("id") ON DELETE CASCADE;
CREATE INDEX IF NOT EXISTS "idx_nilai_project_project_id_fk" ON public."nilai_project" ("project_id");
ALTER TABLE public."nilai_project" ADD CONSTRAINT "nilai_project_ibfk_2" FOREIGN KEY ("siswa_id") REFERENCES public."siswa" ("id") ON DELETE CASCADE;
CREATE INDEX IF NOT EXISTS "idx_nilai_project_siswa_id_fk" ON public."nilai_project" ("siswa_id");
ALTER TABLE public."notifications" ADD CONSTRAINT "notifications_ibfk_1" FOREIGN KEY ("user_id") REFERENCES public."users" ("id") ON DELETE CASCADE;
CREATE INDEX IF NOT EXISTS "idx_notifications_user_id_fk" ON public."notifications" ("user_id");
ALTER TABLE public."parent_accounts" ADD CONSTRAINT "parent_accounts_ibfk_1" FOREIGN KEY ("siswa_id") REFERENCES public."siswa" ("id") ON DELETE CASCADE;
CREATE INDEX IF NOT EXISTS "idx_parent_accounts_siswa_id_fk" ON public."parent_accounts" ("siswa_id");
ALTER TABLE public."penilaian" ADD CONSTRAINT "penilaian_ibfk_1" FOREIGN KEY ("submission_id") REFERENCES public."submissions" ("id") ON DELETE CASCADE;
CREATE INDEX IF NOT EXISTS "idx_penilaian_submission_id_fk" ON public."penilaian" ("submission_id");
ALTER TABLE public."penilaian" ADD CONSTRAINT "penilaian_ibfk_2" FOREIGN KEY ("sub_indikator_id") REFERENCES public."project_sub_indikator" ("id");
CREATE INDEX IF NOT EXISTS "idx_penilaian_sub_indikator_id_fk" ON public."penilaian" ("sub_indikator_id");
ALTER TABLE public."penilaian" ADD CONSTRAINT "penilaian_ibfk_3" FOREIGN KEY ("guru_id") REFERENCES public."guru" ("id");
CREATE INDEX IF NOT EXISTS "idx_penilaian_guru_id_fk" ON public."penilaian" ("guru_id");
ALTER TABLE public."progress_project" ADD CONSTRAINT "fk_progress_campus" FOREIGN KEY ("campus_id") REFERENCES public."campuses" ("id") ON DELETE CASCADE;
CREATE INDEX IF NOT EXISTS "idx_progress_project_campus_id_fk" ON public."progress_project" ("campus_id");
ALTER TABLE public."progress_project" ADD CONSTRAINT "fk_progress_kelas" FOREIGN KEY ("kelas_id") REFERENCES public."kelas" ("id") ON DELETE CASCADE;
CREATE INDEX IF NOT EXISTS "idx_progress_project_kelas_id_fk" ON public."progress_project" ("kelas_id");
ALTER TABLE public."progress_project" ADD CONSTRAINT "fk_progress_project" FOREIGN KEY ("project_id") REFERENCES public."projects" ("id") ON DELETE CASCADE;
CREATE INDEX IF NOT EXISTS "idx_progress_project_project_id_fk" ON public."progress_project" ("project_id");
ALTER TABLE public."progress_project" ADD CONSTRAINT "fk_progress_siswa" FOREIGN KEY ("siswa_id") REFERENCES public."siswa" ("id") ON DELETE CASCADE;
CREATE INDEX IF NOT EXISTS "idx_progress_project_siswa_id_fk" ON public."progress_project" ("siswa_id");
ALTER TABLE public."projects" ADD CONSTRAINT "projects_ibfk_1" FOREIGN KEY ("campus_id") REFERENCES public."campuses" ("id");
CREATE INDEX IF NOT EXISTS "idx_projects_campus_id_fk" ON public."projects" ("campus_id");
ALTER TABLE public."projects" ADD CONSTRAINT "projects_ibfk_2" FOREIGN KEY ("guru_id") REFERENCES public."guru" ("id");
CREATE INDEX IF NOT EXISTS "idx_projects_guru_id_fk" ON public."projects" ("guru_id");
ALTER TABLE public."projects" ADD CONSTRAINT "projects_ibfk_3" FOREIGN KEY ("kelas_id") REFERENCES public."kelas" ("id");
CREATE INDEX IF NOT EXISTS "idx_projects_kelas_id_fk" ON public."projects" ("kelas_id");
ALTER TABLE public."projects" ADD CONSTRAINT "projects_ibfk_4" FOREIGN KEY ("mapel_id") REFERENCES public."mata_pelajaran" ("id");
CREATE INDEX IF NOT EXISTS "idx_projects_mapel_id_fk" ON public."projects" ("mapel_id");
ALTER TABLE public."projects" ADD CONSTRAINT "projects_ibfk_5" FOREIGN KEY ("tahun_ajaran_id") REFERENCES public."tahun_ajaran" ("id");
CREATE INDEX IF NOT EXISTS "idx_projects_tahun_ajaran_id_fk" ON public."projects" ("tahun_ajaran_id");
ALTER TABLE public."projects" ADD CONSTRAINT "projects_ibfk_6" FOREIGN KEY ("semester_id") REFERENCES public."semester" ("id");
CREATE INDEX IF NOT EXISTS "idx_projects_semester_id_fk" ON public."projects" ("semester_id");
ALTER TABLE public."projects" ADD CONSTRAINT "projects_ibfk_7" FOREIGN KEY ("rubrik_id") REFERENCES public."rubrik_penilaian" ("id");
CREATE INDEX IF NOT EXISTS "idx_projects_rubrik_id_fk" ON public."projects" ("rubrik_id");
ALTER TABLE public."project_indikator" ADD CONSTRAINT "project_indikator_ibfk_1" FOREIGN KEY ("project_id") REFERENCES public."projects" ("id") ON DELETE CASCADE;
CREATE INDEX IF NOT EXISTS "idx_project_indikator_project_id_fk" ON public."project_indikator" ("project_id");
ALTER TABLE public."project_siswa" ADD CONSTRAINT "project_siswa_ibfk_1" FOREIGN KEY ("project_id") REFERENCES public."projects" ("id") ON DELETE CASCADE;
CREATE INDEX IF NOT EXISTS "idx_project_siswa_project_id_fk" ON public."project_siswa" ("project_id");
ALTER TABLE public."project_siswa" ADD CONSTRAINT "project_siswa_ibfk_2" FOREIGN KEY ("siswa_id") REFERENCES public."siswa" ("id") ON DELETE CASCADE;
CREATE INDEX IF NOT EXISTS "idx_project_siswa_siswa_id_fk" ON public."project_siswa" ("siswa_id");
ALTER TABLE public."project_sub_indikator" ADD CONSTRAINT "project_sub_indikator_ibfk_1" FOREIGN KEY ("indikator_id") REFERENCES public."project_indikator" ("id") ON DELETE CASCADE;
CREATE INDEX IF NOT EXISTS "idx_project_sub_indikator_indikator_id_fk" ON public."project_sub_indikator" ("indikator_id");
ALTER TABLE public."project_templates" ADD CONSTRAINT "project_templates_ibfk_1" FOREIGN KEY ("created_by") REFERENCES public."guru" ("id") ON DELETE SET NULL;
CREATE INDEX IF NOT EXISTS "idx_project_templates_created_by_fk" ON public."project_templates" ("created_by");
ALTER TABLE public."rapor_catatan" ADD CONSTRAINT "rapor_catatan_ibfk_1" FOREIGN KEY ("siswa_id") REFERENCES public."siswa" ("id") ON DELETE CASCADE;
CREATE INDEX IF NOT EXISTS "idx_rapor_catatan_siswa_id_fk" ON public."rapor_catatan" ("siswa_id");
ALTER TABLE public."rapor_catatan" ADD CONSTRAINT "rapor_catatan_ibfk_2" FOREIGN KEY ("semester_id") REFERENCES public."semester" ("id") ON DELETE CASCADE;
CREATE INDEX IF NOT EXISTS "idx_rapor_catatan_semester_id_fk" ON public."rapor_catatan" ("semester_id");
ALTER TABLE public."rapor_catatan" ADD CONSTRAINT "rapor_catatan_ibfk_3" FOREIGN KEY ("guru_id") REFERENCES public."guru" ("id") ON DELETE CASCADE;
CREATE INDEX IF NOT EXISTS "idx_rapor_catatan_guru_id_fk" ON public."rapor_catatan" ("guru_id");
ALTER TABLE public."rapor_indikator" ADD CONSTRAINT "rapor_indikator_ibfk_1" FOREIGN KEY ("material_id") REFERENCES public."rapor_materi" ("id") ON DELETE CASCADE;
CREATE INDEX IF NOT EXISTS "idx_rapor_indikator_material_id_fk" ON public."rapor_indikator" ("material_id");
ALTER TABLE public."rapor_materi" ADD CONSTRAINT "rapor_materi_ibfk_1" FOREIGN KEY ("subject_id") REFERENCES public."mata_pelajaran" ("id") ON DELETE CASCADE;
CREATE INDEX IF NOT EXISTS "idx_rapor_materi_subject_id_fk" ON public."rapor_materi" ("subject_id");
ALTER TABLE public."rapor_materi" ADD CONSTRAINT "rapor_materi_ibfk_2" FOREIGN KEY ("semester_id") REFERENCES public."semester" ("id") ON DELETE CASCADE;
CREATE INDEX IF NOT EXISTS "idx_rapor_materi_semester_id_fk" ON public."rapor_materi" ("semester_id");
ALTER TABLE public."rapor_nilai" ADD CONSTRAINT "rapor_nilai_ibfk_1" FOREIGN KEY ("siswa_id") REFERENCES public."siswa" ("id") ON DELETE CASCADE;
CREATE INDEX IF NOT EXISTS "idx_rapor_nilai_siswa_id_fk" ON public."rapor_nilai" ("siswa_id");
ALTER TABLE public."rapor_nilai" ADD CONSTRAINT "rapor_nilai_ibfk_2" FOREIGN KEY ("semester_id") REFERENCES public."semester" ("id") ON DELETE CASCADE;
CREATE INDEX IF NOT EXISTS "idx_rapor_nilai_semester_id_fk" ON public."rapor_nilai" ("semester_id");
ALTER TABLE public."rapor_nilai" ADD CONSTRAINT "rapor_nilai_ibfk_3" FOREIGN KEY ("indicator_id") REFERENCES public."rapor_indikator" ("id") ON DELETE CASCADE;
CREATE INDEX IF NOT EXISTS "idx_rapor_nilai_indicator_id_fk" ON public."rapor_nilai" ("indicator_id");
ALTER TABLE public."report_snapshot" ADD CONSTRAINT "report_snapshot_ibfk_1" FOREIGN KEY ("campus_id") REFERENCES public."campuses" ("id") ON DELETE CASCADE;
CREATE INDEX IF NOT EXISTS "idx_report_snapshot_campus_id_fk" ON public."report_snapshot" ("campus_id");
ALTER TABLE public."report_snapshot" ADD CONSTRAINT "report_snapshot_ibfk_2" FOREIGN KEY ("tahun_ajaran_id") REFERENCES public."tahun_ajaran" ("id") ON DELETE CASCADE;
CREATE INDEX IF NOT EXISTS "idx_report_snapshot_tahun_ajaran_id_fk" ON public."report_snapshot" ("tahun_ajaran_id");
ALTER TABLE public."report_snapshot" ADD CONSTRAINT "report_snapshot_ibfk_3" FOREIGN KEY ("kelas_id") REFERENCES public."kelas" ("id") ON DELETE SET NULL;
CREATE INDEX IF NOT EXISTS "idx_report_snapshot_kelas_id_fk" ON public."report_snapshot" ("kelas_id");
ALTER TABLE public."report_snapshot" ADD CONSTRAINT "report_snapshot_ibfk_4" FOREIGN KEY ("siswa_id") REFERENCES public."siswa" ("id") ON DELETE SET NULL;
CREATE INDEX IF NOT EXISTS "idx_report_snapshot_siswa_id_fk" ON public."report_snapshot" ("siswa_id");
ALTER TABLE public."report_snapshot" ADD CONSTRAINT "report_snapshot_ibfk_5" FOREIGN KEY ("project_id") REFERENCES public."projects" ("id") ON DELETE SET NULL;
CREATE INDEX IF NOT EXISTS "idx_report_snapshot_project_id_fk" ON public."report_snapshot" ("project_id");
ALTER TABLE public."revision_requests" ADD CONSTRAINT "revision_requests_ibfk_1" FOREIGN KEY ("submission_id") REFERENCES public."submissions" ("id") ON DELETE CASCADE;
CREATE INDEX IF NOT EXISTS "idx_revision_requests_submission_id_fk" ON public."revision_requests" ("submission_id");
ALTER TABLE public."revision_requests" ADD CONSTRAINT "revision_requests_ibfk_2" FOREIGN KEY ("guru_id") REFERENCES public."guru" ("id");
CREATE INDEX IF NOT EXISTS "idx_revision_requests_guru_id_fk" ON public."revision_requests" ("guru_id");
ALTER TABLE public."rubrik_detail" ADD CONSTRAINT "rubrik_detail_ibfk_1" FOREIGN KEY ("rubrik_id") REFERENCES public."rubrik_penilaian" ("id") ON DELETE CASCADE;
CREATE INDEX IF NOT EXISTS "idx_rubrik_detail_rubrik_id_fk" ON public."rubrik_detail" ("rubrik_id");
ALTER TABLE public."semester" ADD CONSTRAINT "semester_ibfk_1" FOREIGN KEY ("tahun_ajaran_id") REFERENCES public."tahun_ajaran" ("id") ON DELETE CASCADE;
CREATE INDEX IF NOT EXISTS "idx_semester_tahun_ajaran_id_fk" ON public."semester" ("tahun_ajaran_id");
ALTER TABLE public."siswa" ADD CONSTRAINT "siswa_ibfk_1" FOREIGN KEY ("user_id") REFERENCES public."users" ("id") ON DELETE CASCADE;
CREATE INDEX IF NOT EXISTS "idx_siswa_user_id_fk" ON public."siswa" ("user_id");
ALTER TABLE public."student_badges" ADD CONSTRAINT "student_badges_ibfk_1" FOREIGN KEY ("badge_id") REFERENCES public."badges" ("id") ON DELETE CASCADE;
CREATE INDEX IF NOT EXISTS "idx_student_badges_badge_id_fk" ON public."student_badges" ("badge_id");
ALTER TABLE public."student_badges" ADD CONSTRAINT "student_badges_ibfk_2" FOREIGN KEY ("siswa_id") REFERENCES public."siswa" ("id") ON DELETE CASCADE;
CREATE INDEX IF NOT EXISTS "idx_student_badges_siswa_id_fk" ON public."student_badges" ("siswa_id");
ALTER TABLE public."submissions" ADD CONSTRAINT "submissions_ibfk_1" FOREIGN KEY ("project_id") REFERENCES public."projects" ("id") ON DELETE CASCADE;
CREATE INDEX IF NOT EXISTS "idx_submissions_project_id_fk" ON public."submissions" ("project_id");
ALTER TABLE public."submissions" ADD CONSTRAINT "submissions_ibfk_2" FOREIGN KEY ("siswa_id") REFERENCES public."siswa" ("id") ON DELETE CASCADE;
CREATE INDEX IF NOT EXISTS "idx_submissions_siswa_id_fk" ON public."submissions" ("siswa_id");
ALTER TABLE public."submission_files" ADD CONSTRAINT "submission_files_ibfk_1" FOREIGN KEY ("submission_id") REFERENCES public."submissions" ("id") ON DELETE CASCADE;
CREATE INDEX IF NOT EXISTS "idx_submission_files_submission_id_fk" ON public."submission_files" ("submission_id");
ALTER TABLE public."users" ADD CONSTRAINT "users_ibfk_1" FOREIGN KEY ("role_id") REFERENCES public."roles" ("id");
CREATE INDEX IF NOT EXISTS "idx_users_role_id_fk" ON public."users" ("role_id");
ALTER TABLE public."users" ADD CONSTRAINT "users_ibfk_2" FOREIGN KEY ("campus_id") REFERENCES public."campuses" ("id");
CREATE INDEX IF NOT EXISTS "idx_users_campus_id_fk" ON public."users" ("campus_id");
ALTER TABLE public."user_sessions" ADD CONSTRAINT "user_sessions_ibfk_1" FOREIGN KEY ("user_id") REFERENCES public."users" ("id") ON DELETE CASCADE;
CREATE INDEX IF NOT EXISTS "idx_user_sessions_user_id_fk" ON public."user_sessions" ("user_id");

-- Compatibility view (security_invoker = true so RLS is always enforced)
CREATE OR REPLACE VIEW public.semesters WITH (security_invoker = true) AS
SELECT id, tahun_ajaran_id, nama, start_date, end_date FROM public.semester;

-- ============================================================================
-- Auto-Sync progress_project on penilaian INSERT / UPDATE / DELETE
-- ============================================================================
CREATE SCHEMA IF NOT EXISTS private;
REVOKE ALL ON SCHEMA private FROM PUBLIC;

CREATE OR REPLACE FUNCTION private.sync_progress_on_penilaian_change()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_submission_id uuid;
  v_project_id uuid;
  v_siswa_id uuid;
  v_campus_id uuid;
  v_kelas_id uuid;
  v_total_sub integer := 0;
  v_done_sub integer := 0;
  v_pct numeric(5,2) := 0;
BEGIN
  v_submission_id := COALESCE(NEW.submission_id, OLD.submission_id);

  SELECT s.project_id, s.siswa_id
    INTO v_project_id, v_siswa_id
    FROM public.submissions s
   WHERE s.id = v_submission_id;

  IF v_project_id IS NULL OR v_siswa_id IS NULL THEN
    RETURN COALESCE(NEW, OLD);
  END IF;

  SELECT p.campus_id, p.kelas_id
    INTO v_campus_id, v_kelas_id
    FROM public.projects p
   WHERE p.id = v_project_id;

  SELECT COUNT(*)
    INTO v_total_sub
    FROM public.project_sub_indikator psi
    JOIN public.project_indikator pi ON pi.id = psi.indikator_id
   WHERE pi.project_id = v_project_id;

  SELECT COUNT(DISTINCT pen.sub_indikator_id)
    INTO v_done_sub
    FROM public.penilaian pen
    JOIN public.submissions sub ON sub.id = pen.submission_id
   WHERE sub.project_id = v_project_id
     AND sub.siswa_id = v_siswa_id;

  IF v_total_sub > 0 THEN
    v_pct := ROUND((v_done_sub::numeric / v_total_sub::numeric) * 100.0, 2);
  END IF;

  INSERT INTO public.progress_project (
    id, project_id, siswa_id, campus_id, kelas_id,
    total_sub_indikator, completed_sub_indikator, progress_percentage,
    last_assessment_at, created_at, updated_at
  ) VALUES (
    gen_random_uuid(), v_project_id, v_siswa_id, v_campus_id, v_kelas_id,
    v_total_sub, v_done_sub, v_pct,
    now(), now(), now()
  )
  ON CONFLICT (project_id, siswa_id) DO UPDATE SET
    total_sub_indikator     = EXCLUDED.total_sub_indikator,
    completed_sub_indikator = EXCLUDED.completed_sub_indikator,
    progress_percentage     = EXCLUDED.progress_percentage,
    last_assessment_at      = now(),
    updated_at              = now();

  RETURN COALESCE(NEW, OLD);
END;
$$;

DROP TRIGGER IF EXISTS trg_penilaian_sync_progress ON public.penilaian;
CREATE TRIGGER trg_penilaian_sync_progress
AFTER INSERT OR UPDATE OR DELETE ON public.penilaian
FOR EACH ROW EXECUTE FUNCTION private.sync_progress_on_penilaian_change();
