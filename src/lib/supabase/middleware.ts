import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';
import { getDefaultDashboardPath } from '@/lib/utils';

const PUBLIC_PATHS = ['/login', '/auth/callback', '/manifest.webmanifest', '/icons'];

const ROLE_ROUTE_RULES: ReadonlyArray<{ prefix: string; allowedRoles: readonly string[] }> = [
  { prefix: '/admin/campuses', allowedRoles: ['SUPER_ADMIN', 'ADMIN_CAMPUS'] },
  { prefix: '/admin', allowedRoles: ['SUPER_ADMIN'] },
  { prefix: '/campus', allowedRoles: ['SUPER_ADMIN', 'ADMIN_CAMPUS'] },
  { prefix: '/guru', allowedRoles: ['SUPER_ADMIN', 'ADMIN_CAMPUS', 'GURU'] },
  { prefix: '/siswa', allowedRoles: ['SISWA', 'SUPER_ADMIN'] },
  { prefix: '/rapor', allowedRoles: ['SUPER_ADMIN', 'ADMIN_CAMPUS', 'GURU'] },
];

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  const pathname = request.nextUrl.pathname;
  const isPublic = PUBLIC_PATHS.some((p) => pathname.startsWith(p));

  if (!url || !key) {
    if (!isPublic && !pathname.startsWith('/api/')) {
      const loginUrl = request.nextUrl.clone();
      loginUrl.pathname = '/login';
      loginUrl.searchParams.set('config', 'missing');
      return NextResponse.redirect(loginUrl);
    }
    return supabaseResponse;
  }

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        supabaseResponse = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          supabaseResponse.cookies.set(name, value, options)
        );
      },
    },
  });

  let user = null;
  try {
    const res = await supabase.auth.getUser();
    user = res.data.user;
  } catch {
    user = null;
  }

  if (!user && !isPublic && !pathname.startsWith('/api/')) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = '/login';
    loginUrl.searchParams.set('next', pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (user) {
    const role = (user.app_metadata?.role as string | undefined) ?? 'SISWA';

    if (pathname === '/login' || pathname === '/') {
      const target = request.nextUrl.clone();
      target.pathname = getDefaultDashboardPath(role);
      target.search = '';
      return NextResponse.redirect(target);
    }

    for (const rule of ROLE_ROUTE_RULES) {
      if (pathname.startsWith(rule.prefix)) {
        if (!rule.allowedRoles.includes(role)) {
          const fallback = request.nextUrl.clone();
          fallback.pathname = getDefaultDashboardPath(role);
          fallback.search = '';
          return NextResponse.redirect(fallback);
        }
        break;
      }
    }
  }

  return supabaseResponse;
}
