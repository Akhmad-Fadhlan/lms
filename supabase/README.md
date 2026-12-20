# LMS PBL v2 — Supabase Database Setup

## Connected Supabase Project
- **Project Name**: `lms-pbl`
- **Project Ref / ID**: `nrobedpakfyageeymhoi`
- **Organization**: `Afadlan's Org` (`pogkgikdcipfsgjkoiqd`)
- **Region**: `ap-southeast-1` (Singapore)
- **API URL**: `https://nrobedpakfyageeymhoi.supabase.co`

## Migrations Applied
1. `migrations/0001_schema.sql` — 47 PostgreSQL tables, 68 Foreign Keys + FK indexes, `semesters` (`security_invoker = true`) view, `updated_at` triggers, and `private.sync_progress_on_penilaian_change` trigger.
2. `migrations/0002_rls_and_storage.sql` — Private schema RLS helper functions (`private.current_user_role`, `current_user_campus_id`, `current_siswa_id`, `current_guru_id`), Row Level Security enabled on 100% of public tables, and 5 Storage buckets (`avatars`, `materials`, `submissions`, `portfolio`, `rapor-assets`).

## Legacy Data Import (`u378913818_lms (6).sql`)
- Converted via `convert_mysql_to_pg.mjs` into `seed_legacy/*.sql` (9,857 rows across 37 populated tables).
- All 171 existing users synced into `auth.users` & `auth.identities` preserving their original UUIDs, emails, and bcrypt password hashes (`$2y$` → `$2a$`), with authoritative `role` and `campus_id` in `raw_app_meta_data`.
