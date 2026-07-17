import { NextResponse } from 'next/server';
import { createServerClient, type CookieOptions } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { isPlatformAdmin } from '@/lib/auth';

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get('code');

  if (code) {
    const cookieStore = await cookies();
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll() {
            return cookieStore.getAll();
          },
          setAll(cookiesToSet: { name: string; value: string; options: CookieOptions }[]) {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          },
        },
      }
    );
    try {
      const { data, error } = await supabase.auth.exchangeCodeForSession(code);
      if (!error) {
        const dest = isPlatformAdmin(data.user?.email) ? '/admin' : '/dashboard';
        return NextResponse.redirect(`${origin}${dest}`);
      }
    } catch (e) {
      // Auth-server niet bereikbaar (bijv. Supabase-project herstelt nog):
      // nette melding op de loginpagina i.p.v. een servercrash.
      console.error('auth/callback:', e);
      return NextResponse.redirect(`${origin}/login?error=auth-onbereikbaar`);
    }
  }

  return NextResponse.redirect(`${origin}/login?error=link-ongeldig`);
}
