import type { UserRole } from '@/lib/auth';

export type NavIconKey =
  | 'dashboard'
  | 'campus'
  | 'kelas'
  | 'akademik'
  | 'guru'
  | 'siswa'
  | 'projects'
  | 'submissions'
  | 'assessment'
  | 'progress'
  | 'rapor'
  | 'portfolio'
  | 'reports'
  | 'audit'
  | 'notifications'
  | 'profile';

export interface NavItem {
  readonly label: string;
  readonly shortLabel?: string;
  readonly href: string;
  readonly icon: NavIconKey;
}

export interface NavGroup {
  readonly title: string;
  readonly items: readonly NavItem[];
}

export function getSidebarGroups(role: UserRole): readonly NavGroup[] {
  if (role === 'SUPER_ADMIN') {
    return [
      {
        title: 'Utama',
        items: [
          { label: 'Beranda', href: '/admin/dashboard', icon: 'dashboard' },
          { label: 'Kampus', href: '/admin/campuses', icon: 'campus' },
          { label: 'Kelas', href: '/campus/kelas', icon: 'kelas' },
          { label: 'Akademik', href: '/admin/akademik', icon: 'akademik' },
        ],
      },
      {
        title: 'Pengguna',
        items: [
          { label: 'Guru', href: '/admin/guru', icon: 'guru' },
          { label: 'Siswa', href: '/admin/siswa', icon: 'siswa' },
        ],
      },
      {
        title: 'Pembelajaran',
        items: [
          { label: 'Proyek', href: '/guru/projects', icon: 'projects' },
          { label: 'Periksa Tugas', href: '/guru/submissions', icon: 'submissions' },
          { label: 'Penilaian', href: '/guru/assessment', icon: 'assessment' },
          { label: 'Perkembangan', href: '/progress', icon: 'progress' },
          { label: 'Rapor', href: '/rapor', icon: 'rapor' },
        ],
      },
      {
        title: 'Administrasi',
        items: [
          { label: 'Laporan', href: '/admin/reports', icon: 'reports' },
          { label: 'Riwayat Aktivitas', href: '/admin/audit', icon: 'audit' },
        ],
      },
    ];
  }

  if (role === 'ADMIN_CAMPUS') {
    return [
      {
        title: 'Utama',
        items: [
          { label: 'Beranda', href: '/campus/dashboard', icon: 'dashboard' },
          { label: 'Kampus', href: '/admin/campuses', icon: 'campus' },
          { label: 'Kelas', href: '/campus/kelas', icon: 'kelas' },
        ],
      },
      {
        title: 'Pengguna',
        items: [
          { label: 'Guru', href: '/campus/guru', icon: 'guru' },
          { label: 'Siswa', href: '/campus/siswa', icon: 'siswa' },
        ],
      },
      {
        title: 'Pembelajaran',
        items: [
          { label: 'Proyek', href: '/guru/projects', icon: 'projects' },
          { label: 'Periksa Tugas', href: '/guru/submissions', icon: 'submissions' },
          { label: 'Penilaian', href: '/guru/assessment', icon: 'assessment' },
          { label: 'Perkembangan', href: '/progress', icon: 'progress' },
          { label: 'Rapor', href: '/rapor', icon: 'rapor' },
          { label: 'Laporan', href: '/campus/reports', icon: 'reports' },
        ],
      },
    ];
  }

  if (role === 'GURU') {
    return [
      {
        title: 'Mengajar',
        items: [
          { label: 'Kelas Saya', href: '/guru/kelas', icon: 'kelas' },
          { label: 'Proyek', href: '/guru/projects', icon: 'projects' },
          { label: 'Periksa Tugas', href: '/guru/submissions', icon: 'submissions' },
          { label: 'Penilaian', href: '/guru/assessment', icon: 'assessment' },
        ],
      },
      {
        title: 'Pemantauan',
        items: [
          { label: 'Perkembangan', href: '/progress', icon: 'progress' },
          { label: 'Rapor', href: '/rapor', icon: 'rapor' },
        ],
      },
    ];
  }

  return [
    {
      title: 'Belajar Saya',
      items: [
        { label: 'Proyek Saya', href: '/siswa/projects', icon: 'projects' },
        { label: 'Kumpul Tugas', href: '/siswa/submissions', icon: 'submissions' },
        { label: 'Perkembangan', href: '/siswa/progress', icon: 'progress' },
        { label: 'Nilai', href: '/siswa/nilai', icon: 'assessment' },
      ],
    },
    {
      title: 'Portofolio & Rapor',
      items: [
        { label: 'Portofolio', href: '/siswa/portfolio', icon: 'portfolio' },
        { label: 'Rapor Proyek', href: '/siswa/rapor/project', icon: 'rapor' },
      ],
    },
  ];
}

export function getMobileBottomNav(role: UserRole): readonly NavItem[] {
  if (role === 'SUPER_ADMIN') {
    return [
      { label: 'Beranda', href: '/admin/dashboard', icon: 'dashboard' },
      { label: 'Kelas', href: '/campus/kelas', icon: 'kelas' },
      { label: 'Proyek', href: '/guru/projects', icon: 'projects' },
      { label: 'Rapor', href: '/rapor', icon: 'rapor' },
      { label: 'Profil', href: '/profile', icon: 'profile' },
    ];
  }
  if (role === 'ADMIN_CAMPUS') {
    return [
      { label: 'Beranda', href: '/campus/dashboard', icon: 'dashboard' },
      { label: 'Siswa', href: '/campus/siswa', icon: 'siswa' },
      { label: 'Proyek', href: '/guru/projects', icon: 'projects' },
      { label: 'Rapor', href: '/rapor', icon: 'rapor' },
      { label: 'Profil', href: '/profile', icon: 'profile' },
    ];
  }
  if (role === 'GURU') {
    return [
      { label: 'Kelas', href: '/guru/kelas', icon: 'kelas' },
      { label: 'Proyek', href: '/guru/projects', icon: 'projects' },
      { label: 'Tugas', href: '/guru/submissions', icon: 'submissions' },
      { label: 'Nilai', href: '/guru/assessment', icon: 'assessment' },
      { label: 'Rapor', href: '/rapor', icon: 'rapor' },
    ];
  }
  return [
    { label: 'Proyek', href: '/siswa/projects', icon: 'projects' },
    { label: 'Kumpul', href: '/siswa/submissions', icon: 'submissions' },
    { label: 'Progres', href: '/siswa/progress', icon: 'progress' },
    { label: 'Nilai', href: '/siswa/nilai', icon: 'assessment' },
    { label: 'Portofolio', href: '/siswa/portfolio', icon: 'portfolio' },
  ];
}
