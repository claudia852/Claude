import { redirect } from 'next/navigation';
import { db, supabaseAuth } from './supabase';
import type { Company, CompanyAdmin } from './types';

export function isPlatformAdmin(email: string | undefined | null): boolean {
  if (!email) return false;
  const admins = (process.env.ADMIN_EMAILS || '')
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  return admins.includes(email.toLowerCase());
}

export async function currentUserEmail(): Promise<string | null> {
  const supabase = await supabaseAuth();
  const { data } = await supabase.auth.getUser();
  return data.user?.email ?? null;
}

// Resolves the logged-in company admin + their company; redirects to /login otherwise.
export async function requireCompanyAdmin(): Promise<{
  admin: CompanyAdmin;
  company: Company;
  email: string;
}> {
  const email = await currentUserEmail();
  if (!email) redirect('/login');

  const { data: admin } = await db()
    .from('company_admins')
    .select('*')
    .ilike('email', email)
    .maybeSingle();

  if (!admin) {
    // Platform admin landing on the client portal → send to admin panel.
    if (isPlatformAdmin(email)) redirect('/admin');
    redirect('/login?error=geen-toegang');
  }

  const { data: company } = await db()
    .from('companies')
    .select('*')
    .eq('id', admin.company_id)
    .single();

  return { admin, company: company as Company, email };
}

export async function requirePlatformAdmin(): Promise<string> {
  const email = await currentUserEmail();
  if (!email) redirect('/login');
  if (!isPlatformAdmin(email)) redirect('/dashboard');
  return email;
}
