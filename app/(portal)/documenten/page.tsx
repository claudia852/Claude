import { requireCompanyAdmin } from '@/lib/auth';
import { db } from '@/lib/supabase';
import type { Policy } from '@/lib/types';

export const dynamic = 'force-dynamic';

export default async function DocumentenPage() {
  const { company } = await requireCompanyAdmin();
  const { data } = await db()
    .from('policies')
    .select('*')
    .eq('company_id', company.id)
    .neq('status', 'concept')
    .order('versie', { ascending: false });

  const policies = (data ?? []) as Policy[];
  const beleid = policies.filter((p) => p.type === 'ai_beleid');
  const transparantie = policies.find((p) => p.type === 'transparantieteksten' && p.status === 'actueel');

  return (
    <div className="grid gap-10">
      <div>
        <h1 className="text-3xl font-bold">Documenten</h1>
        <p className="text-sm text-ink/60 mt-1">
          AI-beleid en transparantieteksten. Opgesteld op basis van jullie intake; vervangt geen
          juridisch advies.
        </p>
      </div>

      <section className="grid gap-4">
        <h2 className="font-bold">AI-beleid</h2>
        {beleid.length === 0 && (
          <p className="text-sm text-ink/40">
            Nog geen beleid gepubliceerd — dit wordt tijdens de onboarding voor jullie opgesteld.
          </p>
        )}
        {beleid.map((p, i) => (
          <div key={p.id} className="card flex items-center justify-between gap-4 flex-wrap">
            <div>
              <span className="font-medium">Versie {p.versie}</span>{' '}
              <span
                className={`tag ml-2 ${p.status === 'actueel' ? 'bg-accent/10 text-accent' : 'bg-ink/5 text-ink/50'}`}
              >
                {p.status}
              </span>
              <p className="text-xs text-ink/50 mt-1">
                Gegenereerd op {new Date(p.gegenereerd_op).toLocaleDateString('nl-NL')}
              </p>
            </div>
            <div className="flex gap-3">
              <a href={`/api/policies/${p.id}`} className={i === 0 ? 'btn' : 'btn-outline'}>
                Download PDF
              </a>
            </div>
          </div>
        ))}
      </section>

      <section className="grid gap-4">
        <h2 className="font-bold">Transparantieteksten</h2>
        <p className="text-sm text-ink/60 -mt-2">
          Kopieerbare snippets voor jullie website, chatbot en e-mailfooter.
        </p>
        {transparantie ? (
          <div className="card">
            <pre className="whitespace-pre-wrap text-sm font-sans">{transparantie.inhoud}</pre>
            <div className="mt-4">
              <a href={`/api/policies/${transparantie.id}`} className="btn-outline">
                Download PDF
              </a>
            </div>
          </div>
        ) : (
          <p className="text-sm text-ink/40">Nog geen transparantieteksten gepubliceerd.</p>
        )}
      </section>
    </div>
  );
}
