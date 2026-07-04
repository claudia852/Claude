import { NextResponse } from 'next/server';
import { db } from '@/lib/supabase';
import { currentUserEmail, isPlatformAdmin } from '@/lib/auth';
import { complianceScore } from '@/lib/score';
import { auditExportPdf } from '@/lib/pdf/audit-export';
import { logAudit } from '@/lib/audit';
import type { Company, Policy, RegisterItem } from '@/lib/types';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

// Flow F — Audit-export: één PDF met voorblad+score, register, beleid,
// transparantieteksten, certificatenoverzicht (incl. archief) en audit-log.
export async function GET(req: Request) {
  const email = await currentUserEmail();
  if (!email) return NextResponse.json({ error: 'Niet ingelogd' }, { status: 401 });

  const client = db();
  let companyId: string | null = null;
  let wie = email;

  const { data: admin } = await client
    .from('company_admins')
    .select('company_id, naam')
    .ilike('email', email)
    .maybeSingle();

  if (admin) {
    companyId = admin.company_id;
    wie = admin.naam;
  } else if (isPlatformAdmin(email)) {
    companyId = new URL(req.url).searchParams.get('company_id');
  }
  if (!companyId) return NextResponse.json({ error: 'Geen toegang' }, { status: 403 });

  const { data: company } = await client.from('companies').select('*').eq('id', companyId).single();
  if (!company) return NextResponse.json({ error: 'Niet gevonden' }, { status: 404 });

  const [score, { data: register }, { data: policies }, { data: certs }, { data: log }] =
    await Promise.all([
      complianceScore(companyId),
      client.from('ai_register_items').select('*').eq('company_id', companyId).order('tool_naam'),
      client
        .from('policies')
        .select('*')
        .eq('company_id', companyId)
        .eq('status', 'actueel')
        .order('versie', { ascending: false }),
      client
        .from('certificates')
        .select('*, employees!inner(naam, functie, status, company_id)')
        .eq('employees.company_id', companyId)
        .order('created_at', { ascending: false }),
      client
        .from('audit_log')
        .select('actie, wie, timestamp')
        .eq('company_id', companyId)
        .order('timestamp', { ascending: false })
        .limit(200),
    ]);

  const pdf = await auditExportPdf({
    company: company as Company,
    score,
    register: (register ?? []) as RegisterItem[],
    beleid: ((policies ?? []) as Policy[]).find((p) => p.type === 'ai_beleid') ?? null,
    transparantie:
      ((policies ?? []) as Policy[]).find((p) => p.type === 'transparantieteksten') ?? null,
    certificaten: (certs ?? []).map((c: Record<string, unknown>) => {
      const e = c.employees as { naam: string; functie: string | null; status: string };
      return {
        certificaat_nummer: c.certificaat_nummer as string,
        naam: e.naam,
        functie: e.functie,
        employee_status: e.status,
        training_versie: c.training_versie as string,
        uitgiftedatum: c.uitgiftedatum as string,
        verloopdatum: c.verloopdatum as string,
      };
    }),
    auditLog: log ?? [],
  });

  await logAudit(companyId, 'Compliance-dossier geëxporteerd', wie);

  const datum = new Date().toISOString().slice(0, 10);
  return new NextResponse(new Uint8Array(pdf), {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="compliance-dossier-${datum}.pdf"`,
    },
  });
}
