import { db } from './supabase';
import { logAudit } from './audit';
import type { Certificate, Company, Employee, Training } from './types';

// Certificaatnummer: AIC-2026-{bedrijfscode}-{volgnummer}, bijv. AIC-2026-GRW-007
export async function issueCertificate(opts: {
  employee: Employee;
  training: Training;
  company: Company;
}): Promise<Certificate> {
  const client = db();
  const year = new Date().getFullYear();

  // Volgnummer ophogen (v1: geen concurrency op certificaatuitgifte per bedrijf verwacht).
  const next = (opts.company.cert_volgnummer ?? 0) + 1;
  await client.from('companies').update({ cert_volgnummer: next }).eq('id', opts.company.id);

  const nummer = `AIC-${year}-${opts.company.bedrijfscode}-${String(next).padStart(3, '0')}`;

  const verloop = new Date();
  verloop.setMonth(verloop.getMonth() + opts.training.geldig_maanden);

  const { data, error } = await client
    .from('certificates')
    .insert({
      certificaat_nummer: nummer,
      employee_id: opts.employee.id,
      training_id: opts.training.id,
      training_versie: opts.training.versie,
      uitgiftedatum: new Date().toISOString().slice(0, 10),
      verloopdatum: verloop.toISOString().slice(0, 10),
    })
    .select()
    .single();

  if (error) throw error;

  await logAudit(
    opts.company.id,
    `Certificaat ${nummer} uitgegeven aan ${opts.employee.naam}`,
    'systeem'
  );

  return data as Certificate;
}

export function bedrijfscodeFromNaam(naam: string): string {
  const clean = naam.replace(/[^a-zA-Z]/g, '').toUpperCase();
  return (clean.slice(0, 3) || 'AIC').padEnd(3, 'X');
}
