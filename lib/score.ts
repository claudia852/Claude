import { db } from './supabase';
import { certStatus } from './types';

export interface ScoreBreakdown {
  totaal: number; // 0-100
  training: { pct: number; getraind: number; totaal: number };
  register: { pct: number; compleet: number; totaal: number; ontbrekendeDpa: number };
  beleid: { pct: number; actueel: boolean };
  updates: { pct: number; verwerkt: number; totaal: number };
  advies: string;
}

// Gewogen compliance-score:
// 40% team getraind, 25% register compleet, 20% beleid actueel, 15% updates verwerkt.
export async function complianceScore(companyId: string): Promise<ScoreBreakdown> {
  const client = db();

  const [{ data: employees }, { data: register }, { data: policy }, { data: updates }, { data: statuses }] =
    await Promise.all([
      client.from('employees').select('id,status').eq('company_id', companyId).eq('status', 'actief'),
      client.from('ai_register_items').select('id,risiconiveau,dpa_status').eq('company_id', companyId),
      client
        .from('policies')
        .select('id,status')
        .eq('company_id', companyId)
        .eq('type', 'ai_beleid')
        .eq('status', 'actueel')
        .limit(1),
      client.from('law_updates').select('id'),
      client.from('company_update_status').select('law_update_id,status').eq('company_id', companyId),
    ]);

  const activeEmployees = employees ?? [];
  let getraind = 0;
  if (activeEmployees.length > 0) {
    const ids = activeEmployees.map((e) => e.id);
    const { data: certs } = await client
      .from('certificates')
      .select('employee_id,verloopdatum')
      .in('employee_id', ids);
    const valid = new Set(
      (certs ?? [])
        .filter((c) => certStatus(c.verloopdatum) !== 'verlopen')
        .map((c) => c.employee_id)
    );
    getraind = valid.size;
  }
  const trainingPct = activeEmployees.length === 0 ? 0 : (getraind / activeEmployees.length) * 100;

  const items = register ?? [];
  const compleet = items.filter(
    (i) => i.risiconiveau && i.dpa_status && i.dpa_status !== 'ontbreekt'
  ).length;
  const ontbrekendeDpa = items.filter((i) => i.dpa_status === 'ontbreekt').length;
  const registerPct = items.length === 0 ? 0 : (compleet / items.length) * 100;

  const beleidActueel = (policy ?? []).length > 0;
  const beleidPct = beleidActueel ? 100 : 0;

  const allUpdates = updates ?? [];
  const statusMap = new Map((statuses ?? []).map((s) => [s.law_update_id, s.status]));
  const verwerkt = allUpdates.filter((u) => statusMap.get(u.id) === 'verwerkt').length;
  const updatesPct = allUpdates.length === 0 ? 100 : (verwerkt / allUpdates.length) * 100;

  const totaal = Math.round(
    trainingPct * 0.4 + registerPct * 0.25 + beleidPct * 0.2 + updatesPct * 0.15
  );

  // Snelste verbetering in één zin.
  let advies = 'Alles op orde — houd het register en de trainingen actueel.';
  const nietGetraind = activeEmployees.length - getraind;
  if (nietGetraind > 0) {
    advies = `${nietGetraind} medewerker${nietGetraind === 1 ? '' : 's'} nog niet (geldig) getraind → nodig ze uit.`;
  } else if (items.length === 0) {
    advies = 'Het AI-register is nog leeg → voeg de AI-tools toe die jullie gebruiken.';
  } else if (compleet < items.length) {
    advies = `${items.length - compleet} register-item(s) incompleet → vul risiconiveau en DPA-status aan.`;
  } else if (!beleidActueel) {
    advies = 'Er is nog geen actueel AI-beleid → publiceer het beleid.';
  } else if (verwerkt < allUpdates.length) {
    advies = `${allUpdates.length - verwerkt} wetsupdate(s) nog niet verwerkt → lees en markeer als verwerkt.`;
  }

  return {
    totaal,
    training: { pct: Math.round(trainingPct), getraind, totaal: activeEmployees.length },
    register: { pct: Math.round(registerPct), compleet, totaal: items.length, ontbrekendeDpa },
    beleid: { pct: beleidPct, actueel: beleidActueel },
    updates: { pct: Math.round(updatesPct), verwerkt, totaal: allUpdates.length },
    advies,
  };
}
