import { NextResponse } from 'next/server';
import { db } from '@/lib/supabase';
import { sendExpiryWarning, sendTrainingReminder } from '@/lib/email';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

function appUrl() {
  return process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
}

// Flow D — dagelijkse reminder-cron:
// 1. 60 dagen voor certificaatverloop → mail naar beheerder
// 2. 14 dagen voor verloop → mail naar beheerder + medewerker (hertrainingslink)
// 3. uitnodiging na 7 dagen niet afgerond → reminder naar medewerker
export async function GET(req: Request) {
  const auth = req.headers.get('authorization');
  if (auth !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  }

  const client = db();
  const now = new Date();
  const inDays = (n: number) => {
    const d = new Date(now);
    d.setDate(d.getDate() + n);
    return d.toISOString().slice(0, 10);
  };

  const results = { d60: 0, d14: 0, invites: 0 };

  // Beheerders per bedrijf ophalen (eerste beheerder volstaat in v1).
  const { data: admins } = await client.from('company_admins').select('company_id, naam, email');
  const adminByCompany = new Map((admins ?? []).map((a) => [a.company_id, a]));

  // 1 & 2 — verlopende certificaten.
  const { data: expiring } = await client
    .from('certificates')
    .select('*, employees(naam, email, status, company_id)')
    .lte('verloopdatum', inDays(60))
    .gte('verloopdatum', now.toISOString().slice(0, 10));

  for (const cert of expiring ?? []) {
    const emp = cert.employees;
    if (!emp || emp.status !== 'actief') continue;
    const admin = adminByCompany.get(emp.company_id);
    const dagen = Math.ceil(
      (new Date(cert.verloopdatum).getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
    );

    if (dagen <= 14 && !cert.reminder_14_sent) {
      // Nieuwe hertrainingslink voor de medewerker.
      const { data: training } = await client
        .from('trainings')
        .select('id')
        .eq('actief', true)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();
      let token: string | null = null;
      if (training) {
        const { data: assignment } = await client
          .from('training_assignments')
          .insert({ employee_id: cert.employee_id, training_id: training.id })
          .select()
          .single();
        token = assignment?.invite_token ?? null;
      }
      await sendExpiryWarning({
        to: emp.email,
        onderwerp: `Je AI-trainingsbewijs verloopt over ${dagen} dagen`,
        regels: [`Certificaat ${cert.certificaat_nummer} verloopt op ${cert.verloopdatum}.`],
        cta: token
          ? { href: `${appUrl()}/training/${token}`, label: 'Start je hertraining' }
          : undefined,
      });
      if (admin) {
        await sendExpiryWarning({
          to: admin.email,
          onderwerp: `Certificaat van ${emp.naam} verloopt over ${dagen} dagen`,
          regels: [
            `${emp.naam} — certificaat ${cert.certificaat_nummer} verloopt op ${cert.verloopdatum}. De medewerker heeft een hertrainingslink ontvangen.`,
          ],
          cta: { href: `${appUrl()}/team`, label: 'Bekijk het team' },
        });
      }
      await client
        .from('certificates')
        .update({ reminder_14_sent: true, reminder_60_sent: true })
        .eq('id', cert.id);
      results.d14++;
    } else if (dagen <= 60 && !cert.reminder_60_sent) {
      if (admin) {
        await sendExpiryWarning({
          to: admin.email,
          onderwerp: `Certificaat van ${emp.naam} verloopt over ${dagen} dagen`,
          regels: [
            `${emp.naam} — certificaat ${cert.certificaat_nummer} verloopt op ${cert.verloopdatum}. Plan de hertraining in.`,
          ],
          cta: { href: `${appUrl()}/team`, label: 'Bekijk het team' },
        });
      }
      await client.from('certificates').update({ reminder_60_sent: true }).eq('id', cert.id);
      results.d60++;
    }
  }

  // 3 — uitnodigingen ouder dan 7 dagen, nog niet afgerond.
  const sevenDaysAgo = new Date(now);
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

  const { data: stale } = await client
    .from('training_assignments')
    .select('*, employees(naam, email, status, company_id)')
    .in('status', ['uitgenodigd', 'bezig'])
    .eq('reminder_7_sent', false)
    .lte('uitgenodigd_op', sevenDaysAgo.toISOString());

  for (const a of stale ?? []) {
    const emp = a.employees;
    if (!emp || emp.status !== 'actief') continue;
    const { data: company } = await client
      .from('companies')
      .select('naam')
      .eq('id', emp.company_id)
      .single();
    await sendTrainingReminder({
      to: emp.email,
      naam: emp.naam,
      bedrijf: company?.naam ?? '',
      token: a.invite_token,
    });
    await client.from('training_assignments').update({ reminder_7_sent: true }).eq('id', a.id);
    results.invites++;
  }

  return NextResponse.json({ ok: true, ...results });
}
