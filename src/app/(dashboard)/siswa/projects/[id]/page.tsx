import { notFound } from 'next/navigation';
import { requireUserContext } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import {
  ProjectDetailStudio,
  type IndikatorItem,
} from '@/components/features/projects/ProjectDetailStudio';

export default async function SiswaProjectDetailPage({
  params,
}: {
  readonly params: Promise<{ id: string }>;
}) {
  const user = await requireUserContext(['SISWA', 'SUPER_ADMIN']);
  const { id } = await params;
  const supabase = await createClient();

  const [projRes, indRes, progRes] = await Promise.all([
    supabase
      .from('projects')
      .select('*, campuses(nama), kelas(nama), mata_pelajaran(nama)')
      .eq('id', id)
      .single(),
    supabase
      .from('project_indikator')
      .select('*, project_sub_indikator(*)')
      .eq('project_id', id)
      .order('urutan'),
    user.siswaId
      ? supabase
          .from('project_materi_progress')
          .select('materi_id')
          .eq('siswa_id', user.siswaId)
      : Promise.resolve({ data: [] }),
  ]);

  if (!projRes.data) notFound();
  const openedSet = new Set((progRes.data ?? []).map((r) => r.materi_id));
  const p = projRes.data;
  const c = Array.isArray(p.campuses) ? p.campuses[0] : p.campuses;
  const k = Array.isArray(p.kelas) ? p.kelas[0] : p.kelas;
  const m = Array.isArray(p.mata_pelajaran) ? p.mata_pelajaran[0] : p.mata_pelajaran;

  const indikatorIds = (indRes.data ?? []).map((ind) => ind.id);
  const { data: materiRows } =
    indikatorIds.length > 0
      ? await supabase
          .from('project_materi')
          .select('*')
          .in('indikator_id', indikatorIds)
          .order('urutan')
      : { data: null };

  type MateriRow = NonNullable<typeof materiRows>[number];
  const materiByInd = new Map<string, MateriRow[]>();
  for (const mat of materiRows ?? []) {
    const list = materiByInd.get(mat.indikator_id) ?? [];
    list.push(mat);
    materiByInd.set(mat.indikator_id, list);
  }

  const indikators: IndikatorItem[] = (indRes.data ?? []).map((ind) => ({
    id: ind.id,
    nama: ind.nama,
    deskripsi: ind.deskripsi,
    bobot: Number(ind.bobot),
    subIndikators: (ind.project_sub_indikator ?? []).map((s) => ({
      id: s.id,
      nama: s.nama,
      bobot: Number(s.bobot),
    })),
    materis: (materiByInd.get(ind.id) ?? []).map((mat) => ({
      id: mat.id,
      tipe: mat.tipe,
      judul: mat.judul,
      deskripsi: mat.deskripsi,
      file_url: mat.file_url,
      external_url: mat.external_url,
      is_required: mat.is_required,
      opened: openedSet.has(mat.id),
    })),
  }));

  return (
    <ProjectDetailStudio
      mode="siswa"
      siswaId={user.siswaId}
      project={{
        id: p.id,
        nama: p.nama,
        deskripsi: p.deskripsi,
        jenis_project: p.jenis_project,
        teknologi: p.teknologi,
        status: p.status,
        tanggal_mulai: p.tanggal_mulai,
        tanggal_selesai: p.tanggal_selesai,
        campusNama: c?.nama ?? '-',
        kelasNama: k?.nama ?? '-',
        mapelNama: m?.nama ?? '-',
        siswaCount: 0,
        submissionCount: 0,
      }}
      initialIndikators={indikators}
    />
  );
}
