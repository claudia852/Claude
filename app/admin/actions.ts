'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { db } from '@/lib/supabase';
import { requirePlatformAdmin } from '@/lib/auth';
import { logAudit } from '@/lib/audit';
import { bedrijfscodeFromNaam } from '@/lib/certificates';
import { sendAdminWelcome } from '@/lib/email';
import { generateConcepts } from '@/lib/claude';
import type { Company } from '@/lib/types';

// Flow A stap 1 — bedrijf aanmaken.
export async function createCompany(formData: FormData) {
  const email = await requirePlatformAdmin();
  const naam = String(formData.get('naam') ?? '').trim();
  if (!naam) return;

  const code = String(formData.get('bedrijfscode') ?? '').trim().toUpperCase() || bedrijfscodeFromNaam(naam);

  const { data: company, error } = await db()
    .from('companies')
    .insert({
      naam,
      bedrijfscode: code,
      kvk_nummer: String(formData.get('kvk_nummer') ?? '').trim() || null,
      contactpersoon_naam: String(formData.get('contactpersoon_naam') ?? '').trim(),
      contactpersoon_email: String(formData.get('contactpersoon_email') ?? '').trim(),
      plan: String(formData.get('plan') ?? 'starter'),
      status: String(formData.get('status') ?? 'pilot'),
      sector: String(formData.get('sector') ?? '').trim() || null,
    })
    .select()
    .single();

  if (error || !company) throw new Error(error?.message ?? 'Aanmaken mislukt');
  await logAudit(company.id, `Bedrijf ${naam} aangemaakt`, email);
  redirect(`/admin/bedrijven/${company.id}`);
}

// Flow A stap 2 — intake opslaan.
export async function saveIntake(formData: FormData) {
  const email = await requirePlatformAdmin();
  const companyId = String(formData.get('company_id'));

  const intake: Record<string, string> = {};
  for (const [key, value] of formData.entries()) {
    if (key.startsWith('intake_') && String(value).trim()) {
      intake[key.replace('intake_', '')] = String(value).trim();
    }
  }

  await db().from('companies').update({ intake }).eq('id', companyId);
  await logAudit(companyId, 'Intake ingevuld/bijgewerkt', email);
  revalidatePath(`/admin/bedrijven/${companyId}`);
}

// Flow A stap 3 — Claude API: concept register + beleid + transparantieteksten genereren.
export async function runGenerator(formData: FormData) {
  const email = await requirePlatformAdmin();
  const companyId = String(formData.get('company_id'));

  const { data: company } = await db().from('companies').select('*').eq('id', companyId).single();
  if (!company) return;

  const concepts = await generateConcepts(company as Company);
  const client = db();

  // Concept-register: alleen aanvullen als het register nog leeg is.
  const { count } = await client
    .from('ai_register_items')
    .select('id', { count: 'exact', head: true })
    .eq('company_id', companyId);
  if ((count ?? 0) === 0 && concepts.register.length > 0) {
    await client.from('ai_register_items').insert(
      concepts.register.map((r) => ({
        company_id: companyId,
        tool_naam: r.tool_naam,
        aanbieder: r.aanbieder,
        doel_van_gebruik: r.doel_van_gebruik,
        risiconiveau: r.risiconiveau,
        data_categorien: r.data_categorien,
        dpa_status: r.dpa_status,
        laatst_gecontroleerd_op: new Date().toISOString().slice(0, 10),
      }))
    );
  }

  // Concepten opslaan (status concept — Claudia reviewt en publiceert).
  const { data: existing } = await client
    .from('policies')
    .select('versie')
    .eq('company_id', companyId)
    .eq('type', 'ai_beleid')
    .order('versie', { ascending: false })
    .limit(1)
    .maybeSingle();
  const versie = (existing?.versie ?? 0) + 1;

  await client.from('policies').insert([
    { company_id: companyId, type: 'ai_beleid', versie, inhoud: concepts.ai_beleid, status: 'concept' },
    {
      company_id: companyId,
      type: 'transparantieteksten',
      versie,
      inhoud: concepts.transparantieteksten,
      status: 'concept',
    },
  ]);

  await logAudit(companyId, `Concept-register en concept-beleid v${versie} gegenereerd`, email);
  revalidatePath(`/admin/bedrijven/${companyId}`);
}

// Flow A stap 4 — concept reviewen, bewerken en publiceren.
export async function savePolicyDraft(formData: FormData) {
  await requirePlatformAdmin();
  const id = String(formData.get('policy_id'));
  await db().from('policies').update({ inhoud: String(formData.get('inhoud') ?? '') }).eq('id', id);
  revalidatePath('/admin');
}

export async function publishPolicy(formData: FormData) {
  const email = await requirePlatformAdmin();
  const id = String(formData.get('policy_id'));

  const { data: policy } = await db().from('policies').select('*').eq('id', id).single();
  if (!policy) return;

  // Oudere actuele versies van hetzelfde type verouderen.
  await db()
    .from('policies')
    .update({ status: 'verouderd' })
    .eq('company_id', policy.company_id)
    .eq('type', policy.type)
    .eq('status', 'actueel');

  await db().from('policies').update({ status: 'actueel' }).eq('id', id);
  await logAudit(
    policy.company_id,
    `${policy.type === 'ai_beleid' ? 'AI-beleid' : 'Transparantieteksten'} v${policy.versie} gepubliceerd`,
    email
  );
  revalidatePath(`/admin/bedrijven/${policy.company_id}`);
}

// Flow A stap 5 — beheerder uitnodigen (magic link via /login).
export async function addCompanyAdmin(formData: FormData) {
  const email = await requirePlatformAdmin();
  const companyId = String(formData.get('company_id'));
  const naam = String(formData.get('naam') ?? '').trim();
  const adminEmail = String(formData.get('email') ?? '').trim();
  if (!naam || !adminEmail) return;

  const { data: company } = await db()
    .from('companies')
    .select('naam')
    .eq('id', companyId)
    .single();

  const { error } = await db()
    .from('company_admins')
    .insert({ company_id: companyId, naam, email: adminEmail });
  if (error) throw new Error(error.message);

  await sendAdminWelcome({ to: adminEmail, naam, bedrijf: company?.naam ?? '' });
  await logAudit(companyId, `Beheerder ${naam} uitgenodigd`, email);
  revalidatePath(`/admin/bedrijven/${companyId}`);
}

export async function setCompanyStatus(formData: FormData) {
  const email = await requirePlatformAdmin();
  const companyId = String(formData.get('company_id'));
  const status = String(formData.get('status'));
  await db().from('companies').update({ status }).eq('id', companyId);
  await logAudit(companyId, `Status gewijzigd naar ${status}`, email);
  revalidatePath(`/admin/bedrijven/${companyId}`);
  revalidatePath('/admin');
}
