import { requireCompanyAdmin } from '@/lib/auth';
import { db } from '@/lib/supabase';
import type { LawUpdate } from '@/lib/types';
import { setUpdateStatus } from './actions';

export const dynamic = 'force-dynamic';

export default async function UpdatesPage() {
  const { company } = await requireCompanyAdmin();

  const [{ data: updates }, { data: statuses }] = await Promise.all([
    db().from('law_updates').select('*').order('datum', { ascending: false }),
    db().from('company_update_status').select('*').eq('company_id', company.id),
  ]);

  const statusMap = new Map((statuses ?? []).map((s) => [s.law_update_id, s.status]));

  return (
    <div className="grid gap-10">
      <div>
        <h1 className="text-3xl font-bold">Wetsupdates</h1>
        <p className="text-sm text-ink/60 mt-1">
          Relevante wijzigingen in de EU AI Act en aanverwante regels. Markeer een update als
          verwerkt zodra jullie de aangeraden actie hebben uitgevoerd.
        </p>
      </div>

      <section className="grid gap-4 max-w-3xl">
        {((updates ?? []) as LawUpdate[]).map((u) => {
          const status = statusMap.get(u.id) ?? 'nieuw';
          return (
            <article key={u.id} className="card">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="font-bold">{u.titel}</h2>
                  <p className="text-xs text-ink/50">
                    {new Date(u.datum).toLocaleDateString('nl-NL')}
                    {u.actie_vereist && (
                      <span className="tag bg-signal/10 text-signal ml-2">Actie vereist</span>
                    )}
                  </p>
                </div>
                <span
                  className={`tag ${
                    status === 'verwerkt'
                      ? 'bg-accent/10 text-accent'
                      : status === 'gelezen'
                        ? 'bg-warn/10 text-warn'
                        : 'bg-ink/5 text-ink/50'
                  }`}
                >
                  {status}
                </span>
              </div>
              <p className="text-sm mt-3">{u.samenvatting}</p>
              {u.inhoud && (
                <details className="mt-3 text-sm text-ink/70">
                  <summary className="cursor-pointer text-xs underline">Lees meer</summary>
                  <p className="mt-2 whitespace-pre-wrap">{u.inhoud}</p>
                </details>
              )}
              {status !== 'verwerkt' && (
                <div className="mt-4 flex gap-3">
                  {status === 'nieuw' && (
                    <form action={setUpdateStatus}>
                      <input type="hidden" name="law_update_id" value={u.id} />
                      <input type="hidden" name="status" value="gelezen" />
                      <button className="btn-outline text-xs">Markeer als gelezen</button>
                    </form>
                  )}
                  <form action={setUpdateStatus}>
                    <input type="hidden" name="law_update_id" value={u.id} />
                    <input type="hidden" name="status" value="verwerkt" />
                    <button className="btn text-xs">Markeer als verwerkt</button>
                  </form>
                </div>
              )}
            </article>
          );
        })}
        {(updates ?? []).length === 0 && (
          <p className="text-sm text-ink/40">Er zijn nog geen wetsupdates gepubliceerd.</p>
        )}
      </section>
    </div>
  );
}
