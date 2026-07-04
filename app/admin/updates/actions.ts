'use server';

import { revalidatePath } from 'next/cache';
import { db } from '@/lib/supabase';
import { requirePlatformAdmin } from '@/lib/auth';
import { logAudit } from '@/lib/audit';

// Flow E — wetsupdate aanmaken; verschijnt bij álle bedrijven als 'nieuw'.
export async function createLawUpdate(formData: FormData) {
  const email = await requirePlatformAdmin();

  const { data: update, error } = await db()
    .from('law_updates')
    .insert({
      titel: String(formData.get('titel') ?? '').trim(),
      samenvatting: String(formData.get('samenvatting') ?? '').trim(),
      inhoud: String(formData.get('inhoud') ?? '').trim() || null,
      actie_vereist: formData.get('actie_vereist') === 'on',
      nieuwe_training_id: String(formData.get('nieuwe_training_id') ?? '') || null,
    })
    .select()
    .single();
  if (error || !update) throw new Error(error?.message ?? 'Aanmaken mislukt');

  // Status 'nieuw' voor alle bedrijven zodat de banner overal verschijnt.
  const { data: companies } = await db().from('companies').select('id');
  if (companies && companies.length > 0) {
    await db()
      .from('company_update_status')
      .insert(companies.map((c) => ({ company_id: c.id, law_update_id: update.id, status: 'nieuw' })));
  }

  // Optioneel gekoppeld aan een nieuwe trainingsversie → hertraining aanbevolen.
  if (update.nieuwe_training_id) {
    const { data: training } = await db()
      .from('trainings')
      .select('versie')
      .eq('id', update.nieuwe_training_id)
      .single();
    if (training) {
      await db()
        .from('certificates')
        .update({ hertraining_aanbevolen: true })
        .neq('training_versie', training.versie)
        .gte('verloopdatum', new Date().toISOString().slice(0, 10));
    }
  }

  await logAudit(null, `Wetsupdate "${update.titel}" gepusht naar alle bedrijven`, email);
  revalidatePath('/admin/updates');
}

export async function deleteLawUpdate(formData: FormData) {
  await requirePlatformAdmin();
  const id = String(formData.get('id'));
  await db().from('law_updates').delete().eq('id', id);
  revalidatePath('/admin/updates');
}
