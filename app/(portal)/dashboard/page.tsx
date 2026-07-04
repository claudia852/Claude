import Link from 'next/link';
import { requireCompanyAdmin } from '@/lib/auth';
import { complianceScore } from '@/lib/score';
import { db } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

export default async function Dashboard() {
  const { company } = await requireCompanyAdmin();
  const score = await complianceScore(company.id);

  const { data: newUpdates } = await db()
    .from('law_updates')
    .select('id, titel')
    .order('datum', { ascending: false });
  const { data: statuses } = await db()
    .from('company_update_status')
    .select('law_update_id, status')
    .eq('company_id', company.id);
  const statusMap = new Map((statuses ?? []).map((s) => [s.law_update_id, s.status]));
  const openUpdates = (newUpdates ?? []).filter((u) => statusMap.get(u.id) !== 'verwerkt');

  const blocks = [
    {
      label: 'Team getraind',
      value: `${score.training.getraind}/${score.training.totaal}`,
      pct: score.training.pct,
      href: '/team',
    },
    {
      label: 'AI-register',
      value: `${score.register.compleet}/${score.register.totaal} compleet`,
      pct: score.register.pct,
      href: '/register',
    },
    {
      label: 'AI-beleid',
      value: score.beleid.actueel ? 'Actueel' : 'Niet actueel',
      pct: score.beleid.pct,
      href: '/documenten',
    },
    {
      label: 'Wetsupdates',
      value: `${score.updates.verwerkt}/${score.updates.totaal} verwerkt`,
      pct: score.updates.pct,
      href: '/updates',
    },
  ];

  return (
    <div className="grid gap-10">
      {openUpdates.length > 0 && (
        <Link
          href="/updates"
          className="block bg-warn/10 border border-warn/40 px-4 py-3 text-sm"
        >
          <strong>Nieuwe wetsupdate:</strong> {openUpdates[0].titel}
          {openUpdates.length > 1 ? ` (+${openUpdates.length - 1} andere)` : ''} — bekijk en
          verwerk →
        </Link>
      )}

      <section className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="label">Compliance-score</p>
          <div className="flex items-baseline gap-3">
            <span className="text-7xl font-bold text-accent">{score.totaal}</span>
            <span className="text-2xl text-ink/40">/100</span>
          </div>
          <p className="mt-3 text-sm text-ink/70 max-w-xl">{score.advies}</p>
        </div>
        <a href="/api/export" className="btn">
          Download compliance-dossier
        </a>
      </section>

      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {blocks.map((b) => (
          <Link key={b.label} href={b.href} className="card hover:border-ink/40 transition-colors">
            <p className="label">{b.label}</p>
            <p className="text-xl font-bold">{b.value}</p>
            <div className="mt-3 h-1 bg-ink/10">
              <div
                className={`h-1 ${b.pct >= 100 ? 'bg-accent' : b.pct >= 50 ? 'bg-warn' : 'bg-signal'}`}
                style={{ width: `${Math.min(b.pct, 100)}%` }}
              />
            </div>
          </Link>
        ))}
      </section>
    </div>
  );
}
