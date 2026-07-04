'use server';

import { revalidatePath } from 'next/cache';
import { db } from '@/lib/supabase';
import { requireCompanyAdmin } from '@/lib/auth';
import { logAudit } from '@/lib/audit';

export async function setUpdateStatus(formData: FormData) {
  const { company, admin } = await requireCompanyAdmin();
  const updateId = String(formData.get('law_update_id'));
  const status = String(formData.get('status'));
  if (!['gelezen', 'verwerkt'].includes(status)) return;

  await db()
    .from('company_update_status')
    .upsert({ company_id: company.id, law_update_id: updateId, status });

  if (status === 'verwerkt') {
    await logAudit(company.id, `Wetsupdate gemarkeerd als verwerkt`, admin.naam);
  }
  revalidatePath('/updates');
  revalidatePath('/dashboard');
}
