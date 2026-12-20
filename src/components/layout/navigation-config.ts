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
          { label: 'Dashboard', href: '/admin/dashboard', icon: 'dashboard' },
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
          { label: 'Projects', href: '/guru/projects', icon: 'projects' },
          { label: 'Review Submission', href: '/guru/submissions', icon: 'submissions' },
          { label: 'Assessment', href: '/guru/assessment', icon: 'assessment' },
          { label: 'Progress', href: '/progress', icon: 'progress' },
          { label: 'Rapor', href: '/rapor', icon: 'rapor' },
        ],
      },
      {
        title: 'Sistem',
        items: [
          { label: 'Laporan', href: '/admin/reports', icon: 'reports' },
          { label: 'Audit Log', href: '/admin/audit', icon: 'audit' },
        ],
      },
    ];
  }

  if (role === 'ADMIN_CAMPUS') {
    return [
      {
        title: 'Utama',
        items: [
          { label: 'Dashboard', href: '/campus/dashboard', icon: 'dashboard' },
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
          { label: 'Projects', href: '/guru/projects', icon: 'projects' },
          { label: 'Review Submission', href: '/guru/submissions', icon: 'submissions' },
          { label: 'Assessment', href: '/guru/assessment', icon: 'assessment' },
          { label: 'Progress', href: '/progress', icon: 'progress' },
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
          { label: 'Projects', href: '/guru/projects', icon: 'projects' },
          { label: 'Review Submission', href: '/guru/submissions', icon: 'submissions' },
          { label: 'Assessment', href: '/guru/assessment', icon: 'assessment' },
        ],
      },
      {
        title: 'Pemantauan',
        items: [
          { label: 'Progress', href: '/progress', icon: 'progress' },
          { label: 'Rapor', href: '/rapor', icon: 'rapor' },
        ],
      },
    ];
  }

  return [
    {
      title: 'Ruang Belajarmu',
      items: [
        { label: 'Projects', href: '/siswa/projects', icon: 'projects' },
        { label: 'Submission', href: '/siswa/submissions', icon: 'submissions' },
        { label: 'Progress', href: '/siswa/progress', icon: 'progress' },
        { label: 'Nilai', href: '/siswa/nilai', icon: 'assessment' },
      ],
    },
    {
      title: 'Portofolio & Rapor',
      items: [
        { label: 'Portofolio Saya', href: '/siswa/portfolio', icon: 'portfolio' },
        { label: 'Rapor Project', href: '/siswa/rapor/project', icon: 'rapor' },
      ],
    },
  ];
}

export function getMobileBottomNav(role: UserRole): readonly NavItem[] {
  if (role === 'SUPER_ADMIN') {
    return [
      { label: 'Home', href: '/admin/dashboard', icon: 'dashboard' },
      { label: 'Kelas', href: '/campus/kelas', icon: 'kelas' },
      { label: 'Projects', href: '/guru/projects', icon: 'projects' },
      { label: 'Rapor', href: '/rapor', icon: 'rapor' },
      { label: 'Profil', href: '/profile', icon: 'profile' },
    ];
  }
  if (role === 'ADMIN_CAMPUS') {
    return [
      { label: 'Home', href: '/campus/dashboard', icon: 'dashboard' },
      { label: 'Siswa', href: '/campus/siswa', icon: 'siswa' },
      { label: 'Projects', href: '/guru/projects', icon: 'projects' },
      { label: 'Rapor', href: '/rapor', icon: 'rapor' },
      { label: 'Profil', href: '/profile', icon: 'profile' },
    ];
  }
  if (role === 'GURU') {
    return [
      { label: 'Kelas', href: '/guru/kelas', icon: 'kelas' },
      { label: 'Projects', href: '/guru/projects', icon: 'projects' },
      { label: 'Review', href: '/guru/submissions', icon: 'submissions' },
      { label: 'Nilai', href: '/guru/assessment', icon: 'assessment' },
      { label: 'Rapor', href: '/rapor', icon: 'rapor' },
    ];
  }
  return [
    { label: 'Projects', href: '/siswa/projects', icon: 'projects' },
    { label: 'Submit', href: '/siswa/submissions', icon: 'submissions' },
    { label: 'Progress', href: '/siswa/progress', icon: 'progress' },
    { label: 'Nilai', href: '/siswa/nilai', icon: 'assessment' },
    { label: 'Portfolio', href: '/siswa/portfolio', icon: 'portfolio' },
  ];
}
