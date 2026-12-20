'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Award,
  BarChart3,
  Bell,
  BookOpen,
  Building2,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  FileText,
  FolderKanban,
  GraduationCap,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Search,
  ShieldCheck,
  Sun,
  TrendingUp,
  User,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import type { AuthUserContext } from '@/lib/auth';
import { createClient } from '@/lib/supabase/client';
import { cn, getRoleLabel } from '@/lib/utils';
import { Avatar, Badge } from '@/components/ui/primitives';
import {
  getMobileBottomNav,
  getSidebarGroups,
  type NavIconKey,
} from '@/components/layout/navigation-config';

const ICON_MAP: Record<NavIconKey, React.ComponentType<{ className?: string }>> = {
  dashboard: LayoutDashboard,
  campus: Building2,
  kelas: BookOpen,
  akademik: GraduationCap,
  guru: UserCheck,
  siswa: Users,
  projects: FolderKanban,
  submissions: Inbox,
  assessment: ClipboardCheck,
  progress: TrendingUp,
  rapor: FileText,
  portfolio: Award,
  reports: BarChart3,
  audit: ShieldCheck,
  notifications: Bell,
  profile: User,
};

function NavIcon({ name, className }: { readonly name: NavIconKey; readonly className?: string }) {
  const Icon = ICON_MAP[name] ?? FolderKanban;
  return <Icon className={className} />;
}

export function AppShell({
  user,
  children,
}: {
  readonly user: AuthUserContext;
  readonly children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [collapsed, setCollapsed] = React.useState(false);
  const [drawerOpen, setDrawerOpen] = React.useState(false);
  const [cmdOpen, setCmdOpen] = React.useState(false);
  const [cmdQuery, setCmdQuery] = React.useState('');
  const [darkMode, setDarkMode] = React.useState(false);
  const [unreadCount, setUnreadCount] = React.useState(user.unreadNotifications);

  const sidebarGroups = React.useMemo(() => getSidebarGroups(user.role), [user.role]);
  const mobileNav = React.useMemo(() => getMobileBottomNav(user.role), [user.role]);
  const flatItems = React.useMemo(
    () => sidebarGroups.flatMap((g) => g.items),
    [sidebarGroups]
  );

  React.useEffect(() => {
    const isDark = document.documentElement.classList.contains('dark');
    setDarkMode(isDark);
  }, []);

  // Global Cmd+K / Ctrl+K shortcut
  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCmdOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setCmdOpen(false);
        setDrawerOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Realtime notification badge counter via Supabase Realtime
  React.useEffect(() => {
    const supabase = createClient();
    const channel = supabase
      .channel(`notifications:${user.id}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'notifications',
          filter: `user_id=eq.${user.id}`,
        },
        () => {
          setUnreadCount((prev) => prev + 1);
        }
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [user.id]);

  const toggleTheme = () => {
    const next = !darkMode;
    setDarkMode(next);
    document.documentElement.classList.toggle('dark', next);
    localStorage.setItem('lms-theme', next ? 'dark' : 'light');
  };

  const handleLogout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push('/login');
    router.refresh();
  };

  const isRouteActive = (href: string) =>
    pathname === href || (href !== '/' && pathname.startsWith(`${href}/`));

  const filteredCmdItems = flatItems.filter((item) =>
    item.label.toLowerCase().includes(cmdQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] flex">
      {/* Desktop Collapsible Sidebar */}
      <aside
        className={cn(
          'no-print hidden lg:flex flex-col fixed inset-y-0 left-0 z-30 border-r border-[var(--border-subtle)] bg-[var(--bg-surface)] transition-all duration-200',
          collapsed ? 'w-[72px]' : 'w-60'
        )}
      >
        {/* Brand */}
        <div className="flex h-16 items-center gap-3 px-4 border-b border-[var(--border-subtle)]">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl clay-btn-primary">
            <GraduationCap className="h-5 w-5" />
          </div>
          {!collapsed && (
            <div className="min-w-0">
              <div className="font-display text-sm font-extrabold tracking-tight truncate">
                LMS SMP IDN
              </div>
              <span className="inline-block rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300">
                {getRoleLabel(user.role)}
              </span>
            </div>
          )}
        </div>

        {/* Navigation Groups */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
          {sidebarGroups.map((group) => (
            <div key={group.title}>
              {!collapsed && (
                <div className="px-3 mb-1.5 text-[10.5px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                  {group.title}
                </div>
              )}
              <div className="space-y-1">
                {group.items.map((item) => {
                  const active = isRouteActive(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      title={collapsed ? item.label : undefined}
                      className={cn(
                        'flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-medium transition-all duration-150',
                        active
                          ? 'bg-emerald-50 text-emerald-800 font-bold shadow-[inset_0_1px_2px_rgba(255,255,255,0.85),0_4px_10px_-6px_rgba(5,150,105,0.28)] border border-emerald-200/80 dark:bg-emerald-950/80 dark:text-emerald-200 dark:border-emerald-800/70'
                          : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] border border-transparent',
                        collapsed && 'justify-center px-0'
                      )}
                    >
                      <NavIcon
                        name={item.icon}
                        className={cn(
                          'h-[18px] w-[18px] shrink-0',
                          active ? 'text-emerald-600 dark:text-emerald-400' : 'text-[var(--text-muted)]'
                        )}
                      />
                      {!collapsed && <span className="truncate">{item.label}</span>}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* User Footer + Collapse Toggle */}
        <div className="border-t border-[var(--border-subtle)] p-3 space-y-2">
          <Link
            href="/profile"
            className={cn(
              'flex items-center gap-2.5 rounded-xl p-2 hover:bg-[var(--bg-subtle)] transition-colors',
              collapsed && 'justify-center p-1.5'
            )}
          >
            <Avatar name={user.nama} src={user.avatarUrl} size="sm" />
            {!collapsed && (
              <div className="min-w-0 flex-1">
                <div className="truncate text-xs font-bold text-[var(--text-primary)]">
                  {user.nama}
                </div>
                <div className="truncate text-[11px] text-[var(--text-muted)]">
                  {user.campusName}
                </div>
              </div>
            )}
          </Link>
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setCollapsed((prev) => !prev)}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-[var(--border-subtle)] py-1.5 text-xs font-semibold text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] cursor-pointer"
              aria-label="Toggle sidebar"
            >
              {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
              {!collapsed && <span>Ringkas</span>}
            </button>
            {!collapsed && (
              <button
                onClick={handleLogout}
                title="Keluar"
                className="flex h-8 w-8 items-center justify-center rounded-xl border border-[var(--border-subtle)] text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/50 cursor-pointer"
                aria-label="Keluar"
              >
                <LogOut className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </aside>

      {/* Main Content Wrapper */}
      <div
        className={cn(
          'flex-1 flex flex-col min-w-0 transition-all duration-200',
          collapsed ? 'lg:pl-[72px]' : 'lg:pl-60'
        )}
      >
        {/* Sticky Top Header (Desktop & Mobile App Bar) */}
        <header className="no-print sticky top-0 z-20 flex min-h-14 sm:min-h-16 items-center justify-between gap-2 sm:gap-3 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 backdrop-blur-md px-3 sm:px-6 py-2">
          <div className="flex flex-1 items-center gap-2 sm:gap-2.5 min-w-0">
            <button
              onClick={() => setDrawerOpen(true)}
              className="lg:hidden flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] cursor-pointer"
              aria-label="Buka menu"
            >
              <Menu className="h-5 w-5" />
            </button>

            <button
              onClick={() => setCmdOpen(true)}
              className="flex flex-1 sm:flex-none items-center gap-2 h-10 sm:w-72 min-w-0 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/75 px-3 text-xs sm:text-sm text-[var(--text-muted)] hover:border-emerald-400 transition-colors cursor-pointer"
            >
              <Search className="h-4 w-4 shrink-0 text-emerald-600" />
              <span className="truncate flex-1 text-left">Cari menu...</span>
              <kbd className="hidden sm:inline-flex items-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-1.5 py-0.5 text-[10px] font-semibold">
                ⌘K
              </kbd>
            </button>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {user.activeAcademicYear && (
              <Badge tone="emerald" className="hidden md:inline-flex">
                TA {user.activeAcademicYear.nama}
                {user.activeSemester ? ` · ${user.activeSemester.nama}` : ''}
              </Badge>
            )}

            <button
              onClick={toggleTheme}
              className="flex h-10 w-10 items-center justify-center rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] cursor-pointer"
              aria-label="Ubah tema"
            >
              {darkMode ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
            </button>

            <Link
              href="/notifications"
              className="relative flex h-10 w-10 items-center justify-center rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]"
              aria-label="Notifikasi"
            >
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-emerald-600 px-1 text-[10px] font-bold text-white">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </Link>

            <Link href="/profile" className="hidden sm:flex items-center gap-2 pl-1">
              <Avatar name={user.nama} src={user.avatarUrl} size="sm" />
            </Link>
          </div>
        </header>

        {/* Page Body (extra bottom padding on mobile so floating dock never overlaps content) */}
        <main className="flex-1 min-w-0 px-3.5 py-4 sm:px-6 sm:py-6 lg:px-8 pb-28 lg:pb-8 max-w-[1440px] w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Mobile App Mode: Floating Tactile Clay Bottom Dock */}
      <nav
        aria-label="Navigasi Mobile"
        className="no-print lg:hidden fixed bottom-[max(0.65rem,env(safe-area-inset-bottom))] inset-x-2.5 z-30 rounded-[24px] clay-dock px-1.5 py-1.5"
      >
        <div className="grid grid-cols-5 items-center gap-0.5">
          {mobileNav.map((item) => {
            const active = isRouteActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'flex min-w-0 flex-col items-center justify-center gap-1 py-1.5 px-1 rounded-2xl transition-all duration-150',
                  active
                    ? 'clay-btn-primary font-bold'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)] font-medium'
                )}
              >
                <NavIcon name={item.icon} className="h-[18px] w-[18px] shrink-0" />
                <span className="w-full truncate text-center text-[10px] leading-none">
                  {item.label}
                </span>
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Mobile Slide-Over Full Menu Drawer */}
      {drawerOpen && (
        <div className="no-print lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-emerald-950/40 backdrop-blur-xs"
            onClick={() => setDrawerOpen(false)}
          />
          <div className="relative z-10 flex w-72 max-w-[85vw] flex-col bg-[var(--bg-surface)] h-full shadow-2xl">
            <div className="flex items-center justify-between px-4 h-16 border-b border-[var(--border-subtle)]">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-600 to-teal-600 text-white">
                  <GraduationCap className="h-5 w-5" />
                </div>
                <div>
                  <div className="font-display text-sm font-extrabold">LMS PBL IDN</div>
                  <div className="text-[11px] text-emerald-600 font-semibold">
                    {getRoleLabel(user.role)}
                  </div>
                </div>
              </div>
              <button
                onClick={() => setDrawerOpen(false)}
                className="flex h-9 w-9 items-center justify-center rounded-xl hover:bg-[var(--bg-subtle)]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-3 space-y-5">
              {sidebarGroups.map((group) => (
                <div key={group.title}>
                  <div className="px-2.5 mb-1.5 text-[10.5px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                    {group.title}
                  </div>
                  <div className="space-y-1">
                    {group.items.map((item) => {
                      const active = isRouteActive(item.href);
                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={() => setDrawerOpen(false)}
                          className={cn(
                            'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium',
                            active
                              ? 'bg-emerald-50 text-emerald-700 font-semibold dark:bg-emerald-950/70 dark:text-emerald-300'
                              : 'text-[var(--text-secondary)]'
                          )}
                        >
                          <NavIcon name={item.icon} className="h-5 w-5 shrink-0" />
                          <span>{item.label}</span>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t border-[var(--border-subtle)] p-4 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <Avatar name={user.nama} src={user.avatarUrl} size="sm" />
                <div className="min-w-0">
                  <div className="text-xs font-bold truncate">{user.nama}</div>
                  <div className="text-[11px] text-[var(--text-muted)] truncate">
                    {user.campusName}
                  </div>
                </div>
              </div>
              <button
                onClick={handleLogout}
                className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-50 text-rose-600 dark:bg-rose-950/50"
                aria-label="Keluar"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Command Palette (Cmd+K / Ctrl+K) */}
      {cmdOpen && (
        <div
          className="no-print fixed inset-0 z-50 flex items-start justify-center bg-emerald-950/40 backdrop-blur-xs pt-20 px-4"
          onClick={() => setCmdOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 border-b border-[var(--border-subtle)] px-4 py-3">
              <Search className="h-4 w-4 text-emerald-600" />
              <input
                autoFocus
                value={cmdQuery}
                onChange={(e) => setCmdQuery(e.target.value)}
                placeholder="Ketik halaman tujuan..."
                className="flex-1 bg-transparent text-sm outline-none placeholder:text-[var(--text-muted)]"
              />
              <button
                onClick={() => setCmdOpen(false)}
                className="text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              >
                ESC
              </button>
            </div>
            <div className="max-h-72 overflow-y-auto p-2">
              {filteredCmdItems.length === 0 ? (
                <div className="py-8 text-center text-sm text-[var(--text-muted)]">
                  Tidak ada menu yang cocok.
                </div>
              ) : (
                filteredCmdItems.map((item) => (
                  <button
                    key={item.href}
                    onClick={() => {
                      setCmdOpen(false);
                      setCmdQuery('');
                      router.push(item.href);
                    }}
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-[var(--text-primary)] hover:bg-emerald-50 hover:text-emerald-700 dark:hover:bg-emerald-950/60 dark:hover:text-emerald-300 cursor-pointer"
                  >
                    <NavIcon name={item.icon} className="h-4 w-4 text-emerald-600" />
                    <span>{item.label}</span>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
