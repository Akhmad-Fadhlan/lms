-- ============================================================================
-- LMS PBL v2 — Row Level Security (100% Tables) + Private Helpers + Storage
-- Follows Supabase Postgres Best Practices & Security Checklist
-- ============================================================================

-- 1. Non-exposed private schema for SECURITY DEFINER RLS helpers
CREATE SCHEMA IF NOT EXISTS private;
REVOKE ALL ON SCHEMA private FROM PUBLIC;
GRANT USAGE ON SCHEMA private TO authenticated;

CREATE OR REPLACE FUNCTION private.current_user_role()
RETURNS text
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT r.nama
  FROM public.users u
  JOIN public.roles r ON r.id = u.role_id
  WHERE u.id = (SELECT auth.uid())
  LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION private.current_user_campus_id()
RETURNS uuid
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT u.campus_id
  FROM public.users u
  WHERE u.id = (SELECT auth.uid())
  LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION private.current_siswa_id()
RETURNS uuid
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT s.id
  FROM public.siswa s
  WHERE s.user_id = (SELECT auth.uid())
  LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION private.current_guru_id()
RETURNS uuid
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT g.id
  FROM public.guru g
  WHERE g.user_id = (SELECT auth.uid())
  LIMIT 1;
$$;

REVOKE ALL ON FUNCTION private.current_user_role() FROM PUBLIC;
REVOKE ALL ON FUNCTION private.current_user_campus_id() FROM PUBLIC;
REVOKE ALL ON FUNCTION private.current_siswa_id() FROM PUBLIC;
REVOKE ALL ON FUNCTION private.current_guru_id() FROM PUBLIC;

GRANT EXECUTE ON FUNCTION private.current_user_role() TO authenticated;
GRANT EXECUTE ON FUNCTION private.current_user_campus_id() TO authenticated;
GRANT EXECUTE ON FUNCTION private.current_siswa_id() TO authenticated;
GRANT EXECUTE ON FUNCTION private.current_guru_id() TO authenticated;

-- 2. Enable RLS on ALL 47 public tables
ALTER TABLE public."activity_logs" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."badges" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."campuses" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."feedback" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."guru" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."guru_mapel_kelas" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."kelas" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."kelas_guru" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."kelas_siswa" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."login_attempts" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."mata_pelajaran" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."microbit_progress" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."nilai_project" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."notification_queue" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."notifications" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."parent_accounts" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."password_resets" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."penilaian" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."progress_project" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."project_indikator" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."project_materi" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."project_materi_progress" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."project_siswa" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."project_sub_indikator" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."project_templates" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."projects" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."rapor_catatan" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."rapor_indikator" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."rapor_materi" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."rapor_nilai" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."report_snapshot" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."revision_requests" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."roles" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."rubrik_detail" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."rubrik_penilaian" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."semester" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."settings" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."siswa" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."siswa_kompetisi" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."siswa_mengajar" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."siswa_sertifikat" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."student_badges" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."submission_files" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."submissions" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."tahun_ajaran" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."user_sessions" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."users" ENABLE ROW LEVEL SECURITY;

-- 3. Super Admin full access policies + Role/Campus-scoped policies
-- Reference & Academic Master Tables (Read by all authenticated, Write by SUPER_ADMIN)

DROP POLICY IF EXISTS "roles_select_auth" ON public."roles";
CREATE POLICY "roles_select_auth" ON public."roles"
  FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "roles_write_super" ON public."roles";
CREATE POLICY "roles_write_super" ON public."roles"
  FOR ALL TO authenticated
  USING ((SELECT private.current_user_role()) = 'SUPER_ADMIN')
  WITH CHECK ((SELECT private.current_user_role()) = 'SUPER_ADMIN');

DROP POLICY IF EXISTS "campuses_select_auth" ON public."campuses";
CREATE POLICY "campuses_select_auth" ON public."campuses"
  FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "campuses_write_super" ON public."campuses";
CREATE POLICY "campuses_write_super" ON public."campuses"
  FOR ALL TO authenticated
  USING ((SELECT private.current_user_role()) = 'SUPER_ADMIN')
  WITH CHECK ((SELECT private.current_user_role()) = 'SUPER_ADMIN');

DROP POLICY IF EXISTS "tahun_ajaran_select_auth" ON public."tahun_ajaran";
CREATE POLICY "tahun_ajaran_select_auth" ON public."tahun_ajaran"
  FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "tahun_ajaran_write_super" ON public."tahun_ajaran";
CREATE POLICY "tahun_ajaran_write_super" ON public."tahun_ajaran"
  FOR ALL TO authenticated
  USING ((SELECT private.current_user_role()) = 'SUPER_ADMIN')
  WITH CHECK ((SELECT private.current_user_role()) = 'SUPER_ADMIN');

DROP POLICY IF EXISTS "semester_select_auth" ON public."semester";
CREATE POLICY "semester_select_auth" ON public."semester"
  FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "semester_write_super" ON public."semester";
CREATE POLICY "semester_write_super" ON public."semester"
  FOR ALL TO authenticated
  USING ((SELECT private.current_user_role()) = 'SUPER_ADMIN')
  WITH CHECK ((SELECT private.current_user_role()) = 'SUPER_ADMIN');

DROP POLICY IF EXISTS "mata_pelajaran_select_auth" ON public."mata_pelajaran";
CREATE POLICY "mata_pelajaran_select_auth" ON public."mata_pelajaran"
  FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "mata_pelajaran_write_super" ON public."mata_pelajaran";
CREATE POLICY "mata_pelajaran_write_super" ON public."mata_pelajaran"
  FOR ALL TO authenticated
  USING ((SELECT private.current_user_role()) = 'SUPER_ADMIN')
  WITH CHECK ((SELECT private.current_user_role()) = 'SUPER_ADMIN');

DROP POLICY IF EXISTS "rubrik_penilaian_select_auth" ON public."rubrik_penilaian";
CREATE POLICY "rubrik_penilaian_select_auth" ON public."rubrik_penilaian"
  FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "rubrik_penilaian_write_super" ON public."rubrik_penilaian";
CREATE POLICY "rubrik_penilaian_write_super" ON public."rubrik_penilaian"
  FOR ALL TO authenticated
  USING ((SELECT private.current_user_role()) = 'SUPER_ADMIN')
  WITH CHECK ((SELECT private.current_user_role()) = 'SUPER_ADMIN');

DROP POLICY IF EXISTS "rubrik_detail_select_auth" ON public."rubrik_detail";
CREATE POLICY "rubrik_detail_select_auth" ON public."rubrik_detail"
  FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "rubrik_detail_write_super" ON public."rubrik_detail";
CREATE POLICY "rubrik_detail_write_super" ON public."rubrik_detail"
  FOR ALL TO authenticated
  USING ((SELECT private.current_user_role()) = 'SUPER_ADMIN')
  WITH CHECK ((SELECT private.current_user_role()) = 'SUPER_ADMIN');

DROP POLICY IF EXISTS "badges_select_auth" ON public."badges";
CREATE POLICY "badges_select_auth" ON public."badges"
  FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "badges_write_super" ON public."badges";
CREATE POLICY "badges_write_super" ON public."badges"
  FOR ALL TO authenticated
  USING ((SELECT private.current_user_role()) = 'SUPER_ADMIN')
  WITH CHECK ((SELECT private.current_user_role()) = 'SUPER_ADMIN');

-- Users table: Super Admin all, Admin Campus own campus, Guru/Siswa own campus read + self update
DROP POLICY IF EXISTS "users_select_policy" ON public.users;
CREATE POLICY "users_select_policy" ON public.users
  FOR SELECT TO authenticated
  USING (
    id = (SELECT auth.uid())
    OR (SELECT private.current_user_role()) = 'SUPER_ADMIN'
    OR campus_id = (SELECT private.current_user_campus_id())
  );

DROP POLICY IF EXISTS "users_update_self_or_admin" ON public.users;
CREATE POLICY "users_update_self_or_admin" ON public.users
  FOR UPDATE TO authenticated
  USING (
    id = (SELECT auth.uid())
    OR (SELECT private.current_user_role()) = 'SUPER_ADMIN'
    OR ((SELECT private.current_user_role()) = 'ADMIN_CAMPUS' AND campus_id = (SELECT private.current_user_campus_id()))
  )
  WITH CHECK (
    id = (SELECT auth.uid())
    OR (SELECT private.current_user_role()) = 'SUPER_ADMIN'
    OR ((SELECT private.current_user_role()) = 'ADMIN_CAMPUS' AND campus_id = (SELECT private.current_user_campus_id()))
  );

DROP POLICY IF EXISTS "users_insert_delete_admin" ON public.users;
CREATE POLICY "users_insert_delete_admin" ON public.users
  FOR ALL TO authenticated
  USING (
    (SELECT private.current_user_role()) = 'SUPER_ADMIN'
    OR ((SELECT private.current_user_role()) = 'ADMIN_CAMPUS' AND campus_id = (SELECT private.current_user_campus_id()))
  )
  WITH CHECK (
    (SELECT private.current_user_role()) = 'SUPER_ADMIN'
    OR ((SELECT private.current_user_role()) = 'ADMIN_CAMPUS' AND campus_id = (SELECT private.current_user_campus_id()))
  );

-- Profiles: guru & siswa
DROP POLICY IF EXISTS "guru_select_policy" ON public.guru;
CREATE POLICY "guru_select_policy" ON public.guru
  FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "guru_manage_policy" ON public.guru;
CREATE POLICY "guru_manage_policy" ON public.guru
  FOR ALL TO authenticated
  USING (
    user_id = (SELECT auth.uid())
    OR (SELECT private.current_user_role()) IN ('SUPER_ADMIN', 'ADMIN_CAMPUS')
  )
  WITH CHECK (
    user_id = (SELECT auth.uid())
    OR (SELECT private.current_user_role()) IN ('SUPER_ADMIN', 'ADMIN_CAMPUS')
  );

DROP POLICY IF EXISTS "siswa_select_policy" ON public.siswa;
CREATE POLICY "siswa_select_policy" ON public.siswa
  FOR SELECT TO authenticated
  USING (
    user_id = (SELECT auth.uid())
    OR (SELECT private.current_user_role()) IN ('SUPER_ADMIN', 'ADMIN_CAMPUS', 'GURU')
  );
DROP POLICY IF EXISTS "siswa_manage_policy" ON public.siswa;
CREATE POLICY "siswa_manage_policy" ON public.siswa
  FOR ALL TO authenticated
  USING (
    user_id = (SELECT auth.uid())
    OR (SELECT private.current_user_role()) IN ('SUPER_ADMIN', 'ADMIN_CAMPUS')
  )
  WITH CHECK (
    user_id = (SELECT auth.uid())
    OR (SELECT private.current_user_role()) IN ('SUPER_ADMIN', 'ADMIN_CAMPUS')
  );

-- Campus-scoped core academic tables (kelas, projects, progress_project)

DROP POLICY IF EXISTS "kelas_campus_select" ON public."kelas";
CREATE POLICY "kelas_campus_select" ON public."kelas"
  FOR SELECT TO authenticated
  USING (
    (SELECT private.current_user_role()) = 'SUPER_ADMIN'
    OR campus_id = (SELECT private.current_user_campus_id())
  );
DROP POLICY IF EXISTS "kelas_campus_write" ON public."kelas";
CREATE POLICY "kelas_campus_write" ON public."kelas"
  FOR ALL TO authenticated
  USING (
    (SELECT private.current_user_role()) = 'SUPER_ADMIN'
    OR ((SELECT private.current_user_role()) IN ('ADMIN_CAMPUS', 'GURU') AND campus_id = (SELECT private.current_user_campus_id()))
  )
  WITH CHECK (
    (SELECT private.current_user_role()) = 'SUPER_ADMIN'
    OR ((SELECT private.current_user_role()) IN ('ADMIN_CAMPUS', 'GURU') AND campus_id = (SELECT private.current_user_campus_id()))
  );

DROP POLICY IF EXISTS "projects_campus_select" ON public."projects";
CREATE POLICY "projects_campus_select" ON public."projects"
  FOR SELECT TO authenticated
  USING (
    (SELECT private.current_user_role()) = 'SUPER_ADMIN'
    OR campus_id = (SELECT private.current_user_campus_id())
  );
DROP POLICY IF EXISTS "projects_campus_write" ON public."projects";
CREATE POLICY "projects_campus_write" ON public."projects"
  FOR ALL TO authenticated
  USING (
    (SELECT private.current_user_role()) = 'SUPER_ADMIN'
    OR ((SELECT private.current_user_role()) IN ('ADMIN_CAMPUS', 'GURU') AND campus_id = (SELECT private.current_user_campus_id()))
  )
  WITH CHECK (
    (SELECT private.current_user_role()) = 'SUPER_ADMIN'
    OR ((SELECT private.current_user_role()) IN ('ADMIN_CAMPUS', 'GURU') AND campus_id = (SELECT private.current_user_campus_id()))
  );

DROP POLICY IF EXISTS "progress_project_campus_select" ON public."progress_project";
CREATE POLICY "progress_project_campus_select" ON public."progress_project"
  FOR SELECT TO authenticated
  USING (
    (SELECT private.current_user_role()) = 'SUPER_ADMIN'
    OR campus_id = (SELECT private.current_user_campus_id())
  );
DROP POLICY IF EXISTS "progress_project_campus_write" ON public."progress_project";
CREATE POLICY "progress_project_campus_write" ON public."progress_project"
  FOR ALL TO authenticated
  USING (
    (SELECT private.current_user_role()) = 'SUPER_ADMIN'
    OR ((SELECT private.current_user_role()) IN ('ADMIN_CAMPUS', 'GURU') AND campus_id = (SELECT private.current_user_campus_id()))
  )
  WITH CHECK (
    (SELECT private.current_user_role()) = 'SUPER_ADMIN'
    OR ((SELECT private.current_user_role()) IN ('ADMIN_CAMPUS', 'GURU') AND campus_id = (SELECT private.current_user_campus_id()))
  );

-- Class & Project child tables (read authenticated within org, write staff)

DROP POLICY IF EXISTS "kelas_guru_select_auth" ON public."kelas_guru";
CREATE POLICY "kelas_guru_select_auth" ON public."kelas_guru"
  FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "kelas_guru_write_staff" ON public."kelas_guru";
CREATE POLICY "kelas_guru_write_staff" ON public."kelas_guru"
  FOR ALL TO authenticated
  USING ((SELECT private.current_user_role()) IN ('SUPER_ADMIN', 'ADMIN_CAMPUS', 'GURU'))
  WITH CHECK ((SELECT private.current_user_role()) IN ('SUPER_ADMIN', 'ADMIN_CAMPUS', 'GURU'));

DROP POLICY IF EXISTS "kelas_siswa_select_auth" ON public."kelas_siswa";
CREATE POLICY "kelas_siswa_select_auth" ON public."kelas_siswa"
  FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "kelas_siswa_write_staff" ON public."kelas_siswa";
CREATE POLICY "kelas_siswa_write_staff" ON public."kelas_siswa"
  FOR ALL TO authenticated
  USING ((SELECT private.current_user_role()) IN ('SUPER_ADMIN', 'ADMIN_CAMPUS', 'GURU'))
  WITH CHECK ((SELECT private.current_user_role()) IN ('SUPER_ADMIN', 'ADMIN_CAMPUS', 'GURU'));

DROP POLICY IF EXISTS "guru_mapel_kelas_select_auth" ON public."guru_mapel_kelas";
CREATE POLICY "guru_mapel_kelas_select_auth" ON public."guru_mapel_kelas"
  FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "guru_mapel_kelas_write_staff" ON public."guru_mapel_kelas";
CREATE POLICY "guru_mapel_kelas_write_staff" ON public."guru_mapel_kelas"
  FOR ALL TO authenticated
  USING ((SELECT private.current_user_role()) IN ('SUPER_ADMIN', 'ADMIN_CAMPUS', 'GURU'))
  WITH CHECK ((SELECT private.current_user_role()) IN ('SUPER_ADMIN', 'ADMIN_CAMPUS', 'GURU'));

DROP POLICY IF EXISTS "project_indikator_select_auth" ON public."project_indikator";
CREATE POLICY "project_indikator_select_auth" ON public."project_indikator"
  FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "project_indikator_write_staff" ON public."project_indikator";
CREATE POLICY "project_indikator_write_staff" ON public."project_indikator"
  FOR ALL TO authenticated
  USING ((SELECT private.current_user_role()) IN ('SUPER_ADMIN', 'ADMIN_CAMPUS', 'GURU'))
  WITH CHECK ((SELECT private.current_user_role()) IN ('SUPER_ADMIN', 'ADMIN_CAMPUS', 'GURU'));

DROP POLICY IF EXISTS "project_sub_indikator_select_auth" ON public."project_sub_indikator";
CREATE POLICY "project_sub_indikator_select_auth" ON public."project_sub_indikator"
  FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "project_sub_indikator_write_staff" ON public."project_sub_indikator";
CREATE POLICY "project_sub_indikator_write_staff" ON public."project_sub_indikator"
  FOR ALL TO authenticated
  USING ((SELECT private.current_user_role()) IN ('SUPER_ADMIN', 'ADMIN_CAMPUS', 'GURU'))
  WITH CHECK ((SELECT private.current_user_role()) IN ('SUPER_ADMIN', 'ADMIN_CAMPUS', 'GURU'));

DROP POLICY IF EXISTS "project_materi_select_auth" ON public."project_materi";
CREATE POLICY "project_materi_select_auth" ON public."project_materi"
  FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "project_materi_write_staff" ON public."project_materi";
CREATE POLICY "project_materi_write_staff" ON public."project_materi"
  FOR ALL TO authenticated
  USING ((SELECT private.current_user_role()) IN ('SUPER_ADMIN', 'ADMIN_CAMPUS', 'GURU'))
  WITH CHECK ((SELECT private.current_user_role()) IN ('SUPER_ADMIN', 'ADMIN_CAMPUS', 'GURU'));

DROP POLICY IF EXISTS "project_siswa_select_auth" ON public."project_siswa";
CREATE POLICY "project_siswa_select_auth" ON public."project_siswa"
  FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "project_siswa_write_staff" ON public."project_siswa";
CREATE POLICY "project_siswa_write_staff" ON public."project_siswa"
  FOR ALL TO authenticated
  USING ((SELECT private.current_user_role()) IN ('SUPER_ADMIN', 'ADMIN_CAMPUS', 'GURU'))
  WITH CHECK ((SELECT private.current_user_role()) IN ('SUPER_ADMIN', 'ADMIN_CAMPUS', 'GURU'));

DROP POLICY IF EXISTS "project_templates_select_auth" ON public."project_templates";
CREATE POLICY "project_templates_select_auth" ON public."project_templates"
  FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "project_templates_write_staff" ON public."project_templates";
CREATE POLICY "project_templates_write_staff" ON public."project_templates"
  FOR ALL TO authenticated
  USING ((SELECT private.current_user_role()) IN ('SUPER_ADMIN', 'ADMIN_CAMPUS', 'GURU'))
  WITH CHECK ((SELECT private.current_user_role()) IN ('SUPER_ADMIN', 'ADMIN_CAMPUS', 'GURU'));

DROP POLICY IF EXISTS "rapor_materi_select_auth" ON public."rapor_materi";
CREATE POLICY "rapor_materi_select_auth" ON public."rapor_materi"
  FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "rapor_materi_write_staff" ON public."rapor_materi";
CREATE POLICY "rapor_materi_write_staff" ON public."rapor_materi"
  FOR ALL TO authenticated
  USING ((SELECT private.current_user_role()) IN ('SUPER_ADMIN', 'ADMIN_CAMPUS', 'GURU'))
  WITH CHECK ((SELECT private.current_user_role()) IN ('SUPER_ADMIN', 'ADMIN_CAMPUS', 'GURU'));

DROP POLICY IF EXISTS "rapor_indikator_select_auth" ON public."rapor_indikator";
CREATE POLICY "rapor_indikator_select_auth" ON public."rapor_indikator"
  FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "rapor_indikator_write_staff" ON public."rapor_indikator";
CREATE POLICY "rapor_indikator_write_staff" ON public."rapor_indikator"
  FOR ALL TO authenticated
  USING ((SELECT private.current_user_role()) IN ('SUPER_ADMIN', 'ADMIN_CAMPUS', 'GURU'))
  WITH CHECK ((SELECT private.current_user_role()) IN ('SUPER_ADMIN', 'ADMIN_CAMPUS', 'GURU'));

-- Student-owned interactive tables (submissions, portfolio, materi_progress, microbit_progress)

DROP POLICY IF EXISTS "submissions_owner_or_staff_select" ON public."submissions";
CREATE POLICY "submissions_owner_or_staff_select" ON public."submissions"
  FOR SELECT TO authenticated
  USING (
    siswa_id = (SELECT private.current_siswa_id())
    OR (SELECT private.current_user_role()) IN ('SUPER_ADMIN', 'ADMIN_CAMPUS', 'GURU')
  );
DROP POLICY IF EXISTS "submissions_owner_or_staff_write" ON public."submissions";
CREATE POLICY "submissions_owner_or_staff_write" ON public."submissions"
  FOR ALL TO authenticated
  USING (
    siswa_id = (SELECT private.current_siswa_id())
    OR (SELECT private.current_user_role()) IN ('SUPER_ADMIN', 'ADMIN_CAMPUS', 'GURU')
  )
  WITH CHECK (
    siswa_id = (SELECT private.current_siswa_id())
    OR (SELECT private.current_user_role()) IN ('SUPER_ADMIN', 'ADMIN_CAMPUS', 'GURU')
  );

DROP POLICY IF EXISTS "project_materi_progress_owner_or_staff_select" ON public."project_materi_progress";
CREATE POLICY "project_materi_progress_owner_or_staff_select" ON public."project_materi_progress"
  FOR SELECT TO authenticated
  USING (
    siswa_id = (SELECT private.current_siswa_id())
    OR (SELECT private.current_user_role()) IN ('SUPER_ADMIN', 'ADMIN_CAMPUS', 'GURU')
  );
DROP POLICY IF EXISTS "project_materi_progress_owner_or_staff_write" ON public."project_materi_progress";
CREATE POLICY "project_materi_progress_owner_or_staff_write" ON public."project_materi_progress"
  FOR ALL TO authenticated
  USING (
    siswa_id = (SELECT private.current_siswa_id())
    OR (SELECT private.current_user_role()) IN ('SUPER_ADMIN', 'ADMIN_CAMPUS', 'GURU')
  )
  WITH CHECK (
    siswa_id = (SELECT private.current_siswa_id())
    OR (SELECT private.current_user_role()) IN ('SUPER_ADMIN', 'ADMIN_CAMPUS', 'GURU')
  );

DROP POLICY IF EXISTS "siswa_sertifikat_owner_or_staff_select" ON public."siswa_sertifikat";
CREATE POLICY "siswa_sertifikat_owner_or_staff_select" ON public."siswa_sertifikat"
  FOR SELECT TO authenticated
  USING (
    siswa_id = (SELECT private.current_siswa_id())
    OR (SELECT private.current_user_role()) IN ('SUPER_ADMIN', 'ADMIN_CAMPUS', 'GURU')
  );
DROP POLICY IF EXISTS "siswa_sertifikat_owner_or_staff_write" ON public."siswa_sertifikat";
CREATE POLICY "siswa_sertifikat_owner_or_staff_write" ON public."siswa_sertifikat"
  FOR ALL TO authenticated
  USING (
    siswa_id = (SELECT private.current_siswa_id())
    OR (SELECT private.current_user_role()) IN ('SUPER_ADMIN', 'ADMIN_CAMPUS', 'GURU')
  )
  WITH CHECK (
    siswa_id = (SELECT private.current_siswa_id())
    OR (SELECT private.current_user_role()) IN ('SUPER_ADMIN', 'ADMIN_CAMPUS', 'GURU')
  );

DROP POLICY IF EXISTS "siswa_mengajar_owner_or_staff_select" ON public."siswa_mengajar";
CREATE POLICY "siswa_mengajar_owner_or_staff_select" ON public."siswa_mengajar"
  FOR SELECT TO authenticated
  USING (
    siswa_id = (SELECT private.current_siswa_id())
    OR (SELECT private.current_user_role()) IN ('SUPER_ADMIN', 'ADMIN_CAMPUS', 'GURU')
  );
DROP POLICY IF EXISTS "siswa_mengajar_owner_or_staff_write" ON public."siswa_mengajar";
CREATE POLICY "siswa_mengajar_owner_or_staff_write" ON public."siswa_mengajar"
  FOR ALL TO authenticated
  USING (
    siswa_id = (SELECT private.current_siswa_id())
    OR (SELECT private.current_user_role()) IN ('SUPER_ADMIN', 'ADMIN_CAMPUS', 'GURU')
  )
  WITH CHECK (
    siswa_id = (SELECT private.current_siswa_id())
    OR (SELECT private.current_user_role()) IN ('SUPER_ADMIN', 'ADMIN_CAMPUS', 'GURU')
  );

DROP POLICY IF EXISTS "siswa_kompetisi_owner_or_staff_select" ON public."siswa_kompetisi";
CREATE POLICY "siswa_kompetisi_owner_or_staff_select" ON public."siswa_kompetisi"
  FOR SELECT TO authenticated
  USING (
    siswa_id = (SELECT private.current_siswa_id())
    OR (SELECT private.current_user_role()) IN ('SUPER_ADMIN', 'ADMIN_CAMPUS', 'GURU')
  );
DROP POLICY IF EXISTS "siswa_kompetisi_owner_or_staff_write" ON public."siswa_kompetisi";
CREATE POLICY "siswa_kompetisi_owner_or_staff_write" ON public."siswa_kompetisi"
  FOR ALL TO authenticated
  USING (
    siswa_id = (SELECT private.current_siswa_id())
    OR (SELECT private.current_user_role()) IN ('SUPER_ADMIN', 'ADMIN_CAMPUS', 'GURU')
  )
  WITH CHECK (
    siswa_id = (SELECT private.current_siswa_id())
    OR (SELECT private.current_user_role()) IN ('SUPER_ADMIN', 'ADMIN_CAMPUS', 'GURU')
  );

DROP POLICY IF EXISTS "student_badges_owner_or_staff_select" ON public."student_badges";
CREATE POLICY "student_badges_owner_or_staff_select" ON public."student_badges"
  FOR SELECT TO authenticated
  USING (
    siswa_id = (SELECT private.current_siswa_id())
    OR (SELECT private.current_user_role()) IN ('SUPER_ADMIN', 'ADMIN_CAMPUS', 'GURU')
  );
DROP POLICY IF EXISTS "student_badges_owner_or_staff_write" ON public."student_badges";
CREATE POLICY "student_badges_owner_or_staff_write" ON public."student_badges"
  FOR ALL TO authenticated
  USING (
    siswa_id = (SELECT private.current_siswa_id())
    OR (SELECT private.current_user_role()) IN ('SUPER_ADMIN', 'ADMIN_CAMPUS', 'GURU')
  )
  WITH CHECK (
    siswa_id = (SELECT private.current_siswa_id())
    OR (SELECT private.current_user_role()) IN ('SUPER_ADMIN', 'ADMIN_CAMPUS', 'GURU')
  );

-- submission_files, feedback, revision_requests, penilaian (linked via submission_id)

DROP POLICY IF EXISTS "submission_files_select_policy" ON public."submission_files";
CREATE POLICY "submission_files_select_policy" ON public."submission_files"
  FOR SELECT TO authenticated
  USING (
    (SELECT private.current_user_role()) IN ('SUPER_ADMIN', 'ADMIN_CAMPUS', 'GURU')
    OR EXISTS (
      SELECT 1 FROM public.submissions s
      WHERE s.id = "submission_files".submission_id
        AND s.siswa_id = (SELECT private.current_siswa_id())
    )
  );
DROP POLICY IF EXISTS "submission_files_write_policy" ON public."submission_files";
CREATE POLICY "submission_files_write_policy" ON public."submission_files"
  FOR ALL TO authenticated
  USING (
    (SELECT private.current_user_role()) IN ('SUPER_ADMIN', 'ADMIN_CAMPUS', 'GURU')
    OR EXISTS (SELECT 1 FROM public.submissions s WHERE s.id = submission_files.submission_id AND s.siswa_id = (SELECT private.current_siswa_id()))
  )
  WITH CHECK (
    (SELECT private.current_user_role()) IN ('SUPER_ADMIN', 'ADMIN_CAMPUS', 'GURU')
    OR EXISTS (SELECT 1 FROM public.submissions s WHERE s.id = submission_files.submission_id AND s.siswa_id = (SELECT private.current_siswa_id()))
  );

DROP POLICY IF EXISTS "feedback_select_policy" ON public."feedback";
CREATE POLICY "feedback_select_policy" ON public."feedback"
  FOR SELECT TO authenticated
  USING (
    (SELECT private.current_user_role()) IN ('SUPER_ADMIN', 'ADMIN_CAMPUS', 'GURU')
    OR EXISTS (
      SELECT 1 FROM public.submissions s
      WHERE s.id = "feedback".submission_id
        AND s.siswa_id = (SELECT private.current_siswa_id())
    )
  );
DROP POLICY IF EXISTS "feedback_write_policy" ON public."feedback";
CREATE POLICY "feedback_write_policy" ON public."feedback"
  FOR ALL TO authenticated
  USING (
    (SELECT private.current_user_role()) IN ('SUPER_ADMIN', 'ADMIN_CAMPUS', 'GURU')
    
  )
  WITH CHECK (
    (SELECT private.current_user_role()) IN ('SUPER_ADMIN', 'ADMIN_CAMPUS', 'GURU')
    
  );

DROP POLICY IF EXISTS "revision_requests_select_policy" ON public."revision_requests";
CREATE POLICY "revision_requests_select_policy" ON public."revision_requests"
  FOR SELECT TO authenticated
  USING (
    (SELECT private.current_user_role()) IN ('SUPER_ADMIN', 'ADMIN_CAMPUS', 'GURU')
    OR EXISTS (
      SELECT 1 FROM public.submissions s
      WHERE s.id = "revision_requests".submission_id
        AND s.siswa_id = (SELECT private.current_siswa_id())
    )
  );
DROP POLICY IF EXISTS "revision_requests_write_policy" ON public."revision_requests";
CREATE POLICY "revision_requests_write_policy" ON public."revision_requests"
  FOR ALL TO authenticated
  USING (
    (SELECT private.current_user_role()) IN ('SUPER_ADMIN', 'ADMIN_CAMPUS', 'GURU')
    
  )
  WITH CHECK (
    (SELECT private.current_user_role()) IN ('SUPER_ADMIN', 'ADMIN_CAMPUS', 'GURU')
    
  );

DROP POLICY IF EXISTS "penilaian_select_policy" ON public."penilaian";
CREATE POLICY "penilaian_select_policy" ON public."penilaian"
  FOR SELECT TO authenticated
  USING (
    (SELECT private.current_user_role()) IN ('SUPER_ADMIN', 'ADMIN_CAMPUS', 'GURU')
    OR EXISTS (
      SELECT 1 FROM public.submissions s
      WHERE s.id = "penilaian".submission_id
        AND s.siswa_id = (SELECT private.current_siswa_id())
    )
  );
DROP POLICY IF EXISTS "penilaian_write_policy" ON public."penilaian";
CREATE POLICY "penilaian_write_policy" ON public."penilaian"
  FOR ALL TO authenticated
  USING (
    (SELECT private.current_user_role()) IN ('SUPER_ADMIN', 'ADMIN_CAMPUS', 'GURU')
    
  )
  WITH CHECK (
    (SELECT private.current_user_role()) IN ('SUPER_ADMIN', 'ADMIN_CAMPUS', 'GURU')
    
  );

-- nilai_project: Students only see PUBLISHED grades; Staff see & write all
DROP POLICY IF EXISTS "nilai_project_select_policy" ON public.nilai_project;
CREATE POLICY "nilai_project_select_policy" ON public.nilai_project
  FOR SELECT TO authenticated
  USING (
    (SELECT private.current_user_role()) IN ('SUPER_ADMIN', 'ADMIN_CAMPUS', 'GURU')
    OR (siswa_id = (SELECT private.current_siswa_id()) AND status = 'PUBLISHED')
  );
DROP POLICY IF EXISTS "nilai_project_write_staff" ON public.nilai_project;
CREATE POLICY "nilai_project_write_staff" ON public.nilai_project
  FOR ALL TO authenticated
  USING ((SELECT private.current_user_role()) IN ('SUPER_ADMIN', 'ADMIN_CAMPUS', 'GURU'))
  WITH CHECK ((SELECT private.current_user_role()) IN ('SUPER_ADMIN', 'ADMIN_CAMPUS', 'GURU'));

-- rapor_nilai, rapor_catatan, microbit_progress, parent_accounts

DROP POLICY IF EXISTS "rapor_nilai_select_policy" ON public."rapor_nilai";
CREATE POLICY "rapor_nilai_select_policy" ON public."rapor_nilai"
  FOR SELECT TO authenticated
  USING (
    siswa_id = (SELECT private.current_siswa_id())
    OR (SELECT private.current_user_role()) IN ('SUPER_ADMIN', 'ADMIN_CAMPUS', 'GURU')
  );
DROP POLICY IF EXISTS "rapor_nilai_write_staff" ON public."rapor_nilai";
CREATE POLICY "rapor_nilai_write_staff" ON public."rapor_nilai"
  FOR ALL TO authenticated
  USING ((SELECT private.current_user_role()) IN ('SUPER_ADMIN', 'ADMIN_CAMPUS', 'GURU'))
  WITH CHECK ((SELECT private.current_user_role()) IN ('SUPER_ADMIN', 'ADMIN_CAMPUS', 'GURU'));

DROP POLICY IF EXISTS "rapor_catatan_select_policy" ON public."rapor_catatan";
CREATE POLICY "rapor_catatan_select_policy" ON public."rapor_catatan"
  FOR SELECT TO authenticated
  USING (
    siswa_id = (SELECT private.current_siswa_id())
    OR (SELECT private.current_user_role()) IN ('SUPER_ADMIN', 'ADMIN_CAMPUS', 'GURU')
  );
DROP POLICY IF EXISTS "rapor_catatan_write_staff" ON public."rapor_catatan";
CREATE POLICY "rapor_catatan_write_staff" ON public."rapor_catatan"
  FOR ALL TO authenticated
  USING ((SELECT private.current_user_role()) IN ('SUPER_ADMIN', 'ADMIN_CAMPUS', 'GURU'))
  WITH CHECK ((SELECT private.current_user_role()) IN ('SUPER_ADMIN', 'ADMIN_CAMPUS', 'GURU'));

DROP POLICY IF EXISTS "parent_accounts_select_policy" ON public."parent_accounts";
CREATE POLICY "parent_accounts_select_policy" ON public."parent_accounts"
  FOR SELECT TO authenticated
  USING (
    siswa_id = (SELECT private.current_siswa_id())
    OR (SELECT private.current_user_role()) IN ('SUPER_ADMIN', 'ADMIN_CAMPUS', 'GURU')
  );
DROP POLICY IF EXISTS "parent_accounts_write_staff" ON public."parent_accounts";
CREATE POLICY "parent_accounts_write_staff" ON public."parent_accounts"
  FOR ALL TO authenticated
  USING ((SELECT private.current_user_role()) IN ('SUPER_ADMIN', 'ADMIN_CAMPUS', 'GURU'))
  WITH CHECK ((SELECT private.current_user_role()) IN ('SUPER_ADMIN', 'ADMIN_CAMPUS', 'GURU'));

DROP POLICY IF EXISTS "microbit_progress_policy" ON public.microbit_progress;
CREATE POLICY "microbit_progress_policy" ON public.microbit_progress
  FOR ALL TO authenticated
  USING (
    (SELECT private.current_user_role()) IN ('SUPER_ADMIN', 'ADMIN_CAMPUS', 'GURU')
    OR EXISTS (
      SELECT 1 FROM public.users u
      WHERE u.id = (SELECT auth.uid()) AND u.nama = microbit_progress.siswa_nama
    )
  )
  WITH CHECK (
    (SELECT private.current_user_role()) IN ('SUPER_ADMIN', 'ADMIN_CAMPUS', 'GURU')
    OR EXISTS (
      SELECT 1 FROM public.users u
      WHERE u.id = (SELECT auth.uid()) AND u.nama = microbit_progress.siswa_nama
    )
  );

-- Notifications: User sees & marks own read; Staff/System can insert
DROP POLICY IF EXISTS "notifications_self_select" ON public.notifications;
CREATE POLICY "notifications_self_select" ON public.notifications
  FOR SELECT TO authenticated
  USING (
    user_id = (SELECT auth.uid())
    OR (SELECT private.current_user_role()) = 'SUPER_ADMIN'
  );
DROP POLICY IF EXISTS "notifications_self_update" ON public.notifications;
CREATE POLICY "notifications_self_update" ON public.notifications
  FOR UPDATE TO authenticated
  USING (user_id = (SELECT auth.uid()))
  WITH CHECK (user_id = (SELECT auth.uid()));
DROP POLICY IF EXISTS "notifications_insert_staff" ON public.notifications;
CREATE POLICY "notifications_insert_staff" ON public.notifications
  FOR INSERT TO authenticated
  WITH CHECK (
    user_id = (SELECT auth.uid())
    OR (SELECT private.current_user_role()) IN ('SUPER_ADMIN', 'ADMIN_CAMPUS', 'GURU')
  );

-- System / Admin-only tables (activity_logs, user_sessions, login_attempts, password_resets, notification_queue, report_snapshot, settings)

DROP POLICY IF EXISTS "activity_logs_super_admin_only" ON public."activity_logs";
CREATE POLICY "activity_logs_super_admin_only" ON public."activity_logs"
  FOR ALL TO authenticated
  USING ((SELECT private.current_user_role()) = 'SUPER_ADMIN')
  WITH CHECK ((SELECT private.current_user_role()) = 'SUPER_ADMIN');

DROP POLICY IF EXISTS "user_sessions_super_admin_only" ON public."user_sessions";
CREATE POLICY "user_sessions_super_admin_only" ON public."user_sessions"
  FOR ALL TO authenticated
  USING ((SELECT private.current_user_role()) = 'SUPER_ADMIN')
  WITH CHECK ((SELECT private.current_user_role()) = 'SUPER_ADMIN');

DROP POLICY IF EXISTS "login_attempts_super_admin_only" ON public."login_attempts";
CREATE POLICY "login_attempts_super_admin_only" ON public."login_attempts"
  FOR ALL TO authenticated
  USING ((SELECT private.current_user_role()) = 'SUPER_ADMIN')
  WITH CHECK ((SELECT private.current_user_role()) = 'SUPER_ADMIN');

DROP POLICY IF EXISTS "password_resets_super_admin_only" ON public."password_resets";
CREATE POLICY "password_resets_super_admin_only" ON public."password_resets"
  FOR ALL TO authenticated
  USING ((SELECT private.current_user_role()) = 'SUPER_ADMIN')
  WITH CHECK ((SELECT private.current_user_role()) = 'SUPER_ADMIN');

DROP POLICY IF EXISTS "notification_queue_super_admin_only" ON public."notification_queue";
CREATE POLICY "notification_queue_super_admin_only" ON public."notification_queue"
  FOR ALL TO authenticated
  USING ((SELECT private.current_user_role()) = 'SUPER_ADMIN')
  WITH CHECK ((SELECT private.current_user_role()) = 'SUPER_ADMIN');

DROP POLICY IF EXISTS "report_snapshot_super_admin_only" ON public."report_snapshot";
CREATE POLICY "report_snapshot_super_admin_only" ON public."report_snapshot"
  FOR ALL TO authenticated
  USING ((SELECT private.current_user_role()) = 'SUPER_ADMIN')
  WITH CHECK ((SELECT private.current_user_role()) = 'SUPER_ADMIN');

DROP POLICY IF EXISTS "settings_super_admin_only" ON public."settings";
CREATE POLICY "settings_super_admin_only" ON public."settings"
  FOR ALL TO authenticated
  USING ((SELECT private.current_user_role()) = 'SUPER_ADMIN')
  WITH CHECK ((SELECT private.current_user_role()) = 'SUPER_ADMIN');

-- 4. Supabase Storage Buckets & Upsert-Ready Policies (INSERT + SELECT + UPDATE)
INSERT INTO storage.buckets (id, name, public)
VALUES
  ('avatars', 'avatars', true),
  ('materials', 'materials', false),
  ('submissions', 'submissions', false),
  ('portfolio', 'portfolio', false),
  ('rapor-assets', 'rapor-assets', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "storage_avatars_read" ON storage.objects;
CREATE POLICY "storage_avatars_read" ON storage.objects FOR SELECT USING (bucket_id = 'avatars');
DROP POLICY IF EXISTS "storage_avatars_write" ON storage.objects;
CREATE POLICY "storage_avatars_write" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'avatars');
DROP POLICY IF EXISTS "storage_avatars_update" ON storage.objects;
CREATE POLICY "storage_avatars_update" ON storage.objects FOR UPDATE TO authenticated USING (bucket_id = 'avatars') WITH CHECK (bucket_id = 'avatars');

DROP POLICY IF EXISTS "storage_auth_buckets_select" ON storage.objects;
CREATE POLICY "storage_auth_buckets_select" ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id IN ('materials', 'submissions', 'portfolio', 'rapor-assets'));
DROP POLICY IF EXISTS "storage_auth_buckets_insert" ON storage.objects;
CREATE POLICY "storage_auth_buckets_insert" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id IN ('materials', 'submissions', 'portfolio', 'rapor-assets'));
DROP POLICY IF EXISTS "storage_auth_buckets_update" ON storage.objects;
CREATE POLICY "storage_auth_buckets_update" ON storage.objects FOR UPDATE TO authenticated
  USING (bucket_id IN ('materials', 'submissions', 'portfolio', 'rapor-assets'))
  WITH CHECK (bucket_id IN ('materials', 'submissions', 'portfolio', 'rapor-assets'));
