import { NextResponse } from 'next/server';
import { db } from '@/lib/supabase';
import { currentUserEmail, isPlatformAdmin } from '@/lib/auth';
import { policyPdf } from '@/lib/pdf/policy';
import type { Company, Policy } from '@/lib/types';

export const dynamic = 'force-dynamic';

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const email = await currentUserEmail();
  if (!email) return NextResponse.json({ error: 'Niet ingelogd' }, { status: 401 });

  const { data: policy } = await db().from('policies').select('*').eq('id', id).maybeSingle();
  if (!policy) return NextResponse.json({ error: 'Niet gevonden' }, { status: 404 });

  // Alleen de eigen bedrijfsbeheerder of de platform-admin.
  if (!isPlatformAdmin(email)) {
    const { data: admin } = await db()
      .from('company_admins')
      .select('company_id')
      .ilike('email', email)
      .maybeSingle();
    if (!admin || admin.company_id !== policy.company_id) {
      return NextResponse.json({ error: 'Geen toegang' }, { status: 403 });
    }
  }

  const { data: company } = await db()
    .from('companies')
    .select('*')
    .eq('id', policy.company_id)
    .single();

  const pdf = await policyPdf({ policy: policy as Policy, company: company as Company });
  const naam = policy.type === 'ai_beleid' ? 'AI-beleid' : 'Transparantieteksten';

  return new NextResponse(new Uint8Array(pdf), {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="${naam}-v${policy.versie}.pdf"`,
    },
  });
}
