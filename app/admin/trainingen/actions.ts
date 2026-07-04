'use server';

import { revalidatePath } from 'next/cache';
import { db } from '@/lib/supabase';
import { requirePlatformAdmin } from '@/lib/auth';
import { logAudit } from '@/lib/audit';

// Nieuwe trainingsversie publiceren op basis van een bestaande (bij wetswijziging).
export async function publishNewVersion(formData: FormData) {
  const email = await requirePlatformAdmin();
  const baseId = String(formData.get('training_id'));
  const nieuweVersie = String(formData.get('versie') ?? '').trim();
  const markeerHertraining = formData.get('markeer_hertraining') === 'on';
  if (!nieuweVersie) return;

  const client = db();
  const { data: base } = await client.from('trainings').select('*').eq('id', baseId).single();
  if (!base) return;

  await client.from('trainings').update({ actief: false }).eq('id', baseId);
  const { data: nieuw } = await client
    .from('trainings')
    .insert({
      titel: base.titel,
      versie: nieuweVersie,
      beschrijving: base.beschrijving,
      geldig_maanden: base.geldig_maanden,
      modules: base.modules,
      vragen: base.vragen,
      actief: true,
    })
    .select()
    .single();

  if (markeerHertraining && nieuw) {
    // Bestaande geldige certificaten van oudere versies markeren.
    await client
      .from('certificates')
      .update({ hertraining_aanbevolen: true })
      .neq('training_versie', nieuweVersie)
      .gte('verloopdatum', new Date().toISOString().slice(0, 10));
  }

  await logAudit(null, `Trainingsversie ${nieuweVersie} gepubliceerd`, email);
  revalidatePath('/admin/trainingen');
}

export async function updateTrainingContent(formData: FormData) {
  const email = await requirePlatformAdmin();
  const id = String(formData.get('training_id'));

  try {
    const modules = JSON.parse(String(formData.get('modules') ?? '[]'));
    const vragen = JSON.parse(String(formData.get('vragen') ?? '[]'));
    await db()
      .from('trainings')
      .update({
        modules,
        vragen,
        beschrijving: String(formData.get('beschrijving') ?? ''),
        geldig_maanden: Number(formData.get('geldig_maanden') ?? 12),
      })
      .eq('id', id);
    await logAudit(null, 'Trainingsinhoud bijgewerkt', email);
  } catch {
    throw new Error('Ongeldige JSON in modules of vragen.');
  }
  revalidatePath('/admin/trainingen');
}
