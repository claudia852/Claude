import { NextResponse } from 'next/server';
import { db } from '@/lib/supabase';
import { certificatePdf } from '@/lib/pdf/certificate';
import type { Certificate, Company, Employee, Training } from '@/lib/types';

export const dynamic = 'force-dynamic';

// Publiek downloadbaar op certificaatnummer — bevat dezelfde gegevens als de
// publieke verificatiepagina (/verify/{nummer}).
export async function GET(
  _req: Request,
  { params }: { params: Promise<{ nummer: string }> }
) {
  const { nummer } = await params;
  const client = db();

  const { data: cert } = await client
    .from('certificates')
    .select('*')
    .eq('certificaat_nummer', decodeURIComponent(nummer))
    .maybeSingle();
  if (!cert) return NextResponse.json({ error: 'Niet gevonden' }, { status: 404 });

  const [{ data: employee }, { data: training }] = await Promise.all([
    client.from('employees').select('*').eq('id', cert.employee_id).single(),
    client.from('trainings').select('*').eq('id', cert.training_id).single(),
  ]);
  const { data: company } = await client
    .from('companies')
    .select('*')
    .eq('id', employee!.company_id)
    .single();

  const pdf = await certificatePdf({
    cert: cert as Certificate,
    employee: employee as Employee,
    company: company as Company,
    training: training as Training,
  });

  return new NextResponse(new Uint8Array(pdf), {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="${cert.certificaat_nummer}.pdf"`,
    },
  });
}
