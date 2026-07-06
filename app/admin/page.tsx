import Link from 'next/link';
import { requirePlatformAdmin } from '@/lib/auth';
import { db } from '@/lib/supabase';
import { complianceScore } from '@/lib/score';
import type { Company } from '@/lib/types';

export const dynamic = 'force-dynamic';

export default async function AdminOverview() {
  await requirePlatformAdmin();

  const { data } = await db().from('companies').select('*').order('created_at', { ascending: false });
  const companies = (data ?? []) as Company[];

  const scores = await Promise.all(companies.map((c) => complianceScore(c.id)));

  const { data: lastActivity } = await db()
    .from('audit_log')
    .select('company_id, timestamp')
    .order('timestamp', { ascending: false })
    .limit(500);
  const activityMap = new Map<string, string>();
  for (const a of lastActivity ?? []) {
    if (a.company_id && !activityMap.has(a.company_id)) activityMap.set(a.company_id, a.timestamp);
  }

  return (
    <div className="grid gap-8">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <h1 className="text-3xl font-bold">Bedrijven</h1>
        <Link href="/admin/bedrijven/nieuw" className="btn">
          + Bedrijf aanmaken
        </Link>
      </div>

      <section className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left border-b border-ink/10">
              <th className="py-2 pr-4 font-normal label">Bedrijf</th>
              <th className="py-2 pr-4 font-normal label">Score</th>
              <th className="py-2 pr-4 font-normal label">Plan</th>
              <th className="py-2 pr-4 font-normal label">Status</th>
              <th className="py-2 pr-4 font-normal label">Laatste activiteit</th>
              <th className="py-2 font-normal label"></th>
            </tr>
          </thead>
          <tbody>
            {companies.map((c, i) => (
              <tr key={c.id} className="border-b border-ink/5">
                <td className="py-3 pr-4">
                  <div className="font-medium">{c.naam}</div>
                  <div className="text-xs text-ink/50">{c.contactpersoon_email}</div>
                </td>
                <td className="py-3 pr-4">
                  <span
                    className={`font-bold ${scores[i].totaal >= 80 ? 'text-accent' : scores[i].totaal >= 50 ? 'text-warn' : 'text-signal'}`}
                  >
                    {scores[i].totaal}
                  </span>
                  <span className="text-ink/40">/100</span>
                </td>
                <td className="py-3 pr-4 capitalize">{c.plan}</td>
                <td className="py-3 pr-4">
                  <span
                    className={`tag ${c.status === 'actief' ? 'bg-accent/10 text-accent' : c.status === 'pilot' ? 'bg-warn/10 text-warn' : 'bg-ink/5 text-ink/50'}`}
                  >
                    {c.status}
                  </span>
                </td>
                <td className="py-3 pr-4 text-xs text-ink/50">
                  {activityMap.get(c.id)
                    ? new Date(activityMap.get(c.id)!).toLocaleDateString('nl-NL')
                    : '—'}
                </td>
                <td className="py-3 text-right">
                  <Link href={`/admin/bedrijven/${c.id}`} className="underline text-xs">
                    Beheren →
                  </Link>
                </td>
              </tr>
            ))}
            {companies.length === 0 && (
              <tr>
                <td colSpan={6} className="py-8 text-center text-ink/40">
                  Nog geen bedrijven. Maak het eerste bedrijf aan.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </section>
    </div>
  );
}
