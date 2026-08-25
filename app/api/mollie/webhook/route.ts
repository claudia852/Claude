import { NextResponse } from 'next/server';
import { db } from '@/lib/supabase';
import { getMolliePayment } from '@/lib/mollie';
import { sendTrainingInvite } from '@/lib/email';
import { logAudit } from '@/lib/audit';

export const dynamic = 'force-dynamic';

const PARTICULIER_COMPANY_ID = 'a11e0000-0000-4000-8000-000000000001';

// Mollie POST't application/x-www-form-urlencoded met alleen `id` (payment id).
// Wij halen de betaling zelf bij Mollie op — de webhook-inhoud is dus niet te spoofen.
export async function POST(req: Request) {
  const form = await req.formData();
  const paymentId = String(form.get('id') ?? '');
  if (!paymentId) return NextResponse.json({ error: 'geen id' }, { status: 400 });

  const payment = await getMolliePayment(paymentId);
  const client = db();

  const { data: purchase } = await client
    .from('purchases')
    .select('*')
    .eq('mollie_payment_id', paymentId)
    .maybeSingle();
  // Altijd 200 teruggeven bij onbekende id, anders blijft Mollie herhalen.
  if (!purchase) return NextResponse.json({ ok: true });

  if (payment.status !== 'paid') {
    if (['canceled', 'expired', 'failed'].includes(payment.status) && purchase.status === 'open') {
      await client.from('purchases').update({ status: 'mislukt' }).eq('id', purchase.id);
    }
    return NextResponse.json({ ok: true });
  }

  // Betaald. Idempotent: al verwerkt = klaar (Mollie kan webhooks herhalen).
  if (purchase.status === 'betaald' && purchase.employee_id) {
    return NextResponse.json({ ok: true });
  }

  // Deelnemer aanmaken of hergebruiken (herhaalaankoop = hertraining).
  const { data: existing } = await client
    .from('employees')
    .select('id')
    .eq('company_id', PARTICULIER_COMPANY_ID)
    .ilike('email', purchase.email)
    .maybeSingle();

  let employeeId = existing?.id as string | undefined;
  if (!employeeId) {
    const { data: employee, error } = await client
      .from('employees')
      .insert({
        company_id: PARTICULIER_COMPANY_ID,
        naam: purchase.naam,
        email: purchase.email,
        functie: 'Particuliere deelnemer',
      })
      .select()
      .single();
    if (error || !employee) {
      console.error('mollie/webhook employee insert:', error);
      return NextResponse.json({ error: 'employee' }, { status: 500 });
    }
    employeeId = employee.id;
  }

  const { data: training } = await client
    .from('trainings')
    .select('id')
    .eq('actief', true)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();
  if (!training) return NextResponse.json({ error: 'geen actieve training' }, { status: 500 });

  const { data: assignment } = await client
    .from('training_assignments')
    .insert({ employee_id: employeeId, training_id: training.id })
    .select()
    .single();

  await client
    .from('purchases')
    .update({ status: 'betaald', employee_id: employeeId })
    .eq('id', purchase.id);

  if (assignment) {
    await sendTrainingInvite({
      to: purchase.email,
      naam: purchase.naam,
      bedrijf: 'AI Compliant',
      token: assignment.invite_token,
    });
  }

  await logAudit(
    PARTICULIER_COMPANY_ID,
    `Particuliere aankoop verwerkt voor ${purchase.naam} (€12,99)`,
    'mollie-webhook'
  );

  return NextResponse.json({ ok: true });
}
