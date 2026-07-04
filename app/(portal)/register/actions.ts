'use server';

import { revalidatePath } from 'next/cache';
import { db } from '@/lib/supabase';
import { requireCompanyAdmin } from '@/lib/auth';
import { logAudit } from '@/lib/audit';

export async function addRegisterItem(formData: FormData) {
  const { company, admin } = await requireCompanyAdmin();
  const tool = String(formData.get('tool_naam') ?? '').trim();
  if (!tool) return;

  await db().from('ai_register_items').insert({
    company_id: company.id,
    tool_naam: tool,
    aanbieder: String(formData.get('aanbieder') ?? '').trim() || null,
    doel_van_gebruik: String(formData.get('doel_van_gebruik') ?? '').trim() || null,
    risiconiveau: (formData.get('risiconiveau') as string) || null,
    data_categorien: formData.getAll('data_categorien').map(String),
    dpa_status: (formData.get('dpa_status') as string) || null,
    laatst_gecontroleerd_op: new Date().toISOString().slice(0, 10),
  });

  await logAudit(company.id, `AI-tool "${tool}" toegevoegd aan register`, admin.naam);
  revalidatePath('/register');
}

export async function updateRegisterItem(formData: FormData) {
  const { company, admin } = await requireCompanyAdmin();
  const id = String(formData.get('id'));

  await db()
    .from('ai_register_items')
    .update({
      tool_naam: String(formData.get('tool_naam') ?? '').trim(),
      aanbieder: String(formData.get('aanbieder') ?? '').trim() || null,
      doel_van_gebruik: String(formData.get('doel_van_gebruik') ?? '').trim() || null,
      risiconiveau: (formData.get('risiconiveau') as string) || null,
      data_categorien: formData.getAll('data_categorien').map(String),
      dpa_status: (formData.get('dpa_status') as string) || null,
      laatst_gecontroleerd_op: new Date().toISOString().slice(0, 10),
    })
    .eq('id', id)
    .eq('company_id', company.id);

  await logAudit(company.id, `Register-item bijgewerkt`, admin.naam);
  revalidatePath('/register');
}

export async function deleteRegisterItem(formData: FormData) {
  const { company, admin } = await requireCompanyAdmin();
  const id = String(formData.get('id'));
  const { data } = await db()
    .from('ai_register_items')
    .delete()
    .eq('id', id)
    .eq('company_id', company.id)
    .select()
    .maybeSingle();
  if (data) await logAudit(company.id, `AI-tool "${data.tool_naam}" verwijderd uit register`, admin.naam);
  revalidatePath('/register');
}
