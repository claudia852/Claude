import { db } from './supabase';

export async function logAudit(companyId: string | null, actie: string, wie: string) {
  await db().from('audit_log').insert({ company_id: companyId, actie, wie });
}
