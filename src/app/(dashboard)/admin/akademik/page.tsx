import { requireUserContext } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { AkademikManager } from '@/components/features/academic/AkademikManager';

export default async function AkademikPage() {
  await requireUserContext(['SUPER_ADMIN']);
  const supabase = await createClient();

  const [yearsRes, smtRes, mapelRes] = await Promise.all([
    supabase.from('tahun_ajaran').select('*').order('start_date', { ascending: false }),
    supabase.from('semester').select('*').order('start_date', { ascending: false }),
    supabase.from('mata_pelajaran').select('*').order('nama'),
  ]);

  return (
    <AkademikManager
      initialYears={yearsRes.data ?? []}
      initialSemesters={smtRes.data ?? []}
      initialSubjects={mapelRes.data ?? []}
    />
  );
}
