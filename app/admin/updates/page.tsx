import { requirePlatformAdmin } from '@/lib/auth';
import { db } from '@/lib/supabase';
import type { LawUpdate, Training } from '@/lib/types';
import { createLawUpdate, deleteLawUpdate } from './actions';

export const dynamic = 'force-dynamic';

export default async function AdminUpdatesPage() {
  await requirePlatformAdmin();

  const [{ data: updates }, { data: trainings }, { data: statuses }] = await Promise.all([
    db().from('law_updates').select('*').order('datum', { ascending: false }),
    db().from('trainings').select('id, titel, versie').order('created_at', { ascending: false }),
    db().from('company_update_status').select('law_update_id, status'),
  ]);

  const verwerktCount = (id: string) =>
    (statuses ?? []).filter((s) => s.law_update_id === id && s.status === 'verwerkt').length;
  const totalCount = (id: string) => (statuses ?? []).filter((s) => s.law_update_id === id).length;

  return (
    <div className="grid gap-8">
      <h1 className="text-3xl font-bold">Wetsupdates</h1>

      <section className="card max-w-2xl">
        <h2 className="font-bold mb-4">Nieuwe update pushen (naar alle bedrijven)</h2>
        <form action={createLawUpdate} className="grid gap-3">
          <div>
            <label className="label">Titel</label>
            <input name="titel" required className="input" />
          </div>
          <div>
            <label className="label">Samenvatting (verschijnt in de feed)</label>
            <textarea name="samenvatting" rows={2} required className="input" />
          </div>
          <div>
            <label className="label">Volledige inhoud (optioneel)</label>
            <textarea name="inhoud" rows={5} className="input" />
          </div>
          <div className="flex flex-wrap items-center gap-6">
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" name="actie_vereist" />
              Actie vereist
            </label>
            <div>
              <label className="label">Koppel nieuwe trainingsversie (optioneel)</label>
              <select name="nieuwe_training_id" className="input w-auto">
                <option value="">— geen —</option>
                {((trainings ?? []) as Training[]).map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.titel} v{t.versie}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <button className="btn justify-center">Push naar alle bedrijven</button>
        </form>
      </section>

      <section className="grid gap-3 max-w-2xl">
        {((updates ?? []) as LawUpdate[]).map((u) => (
          <div key={u.id} className="card flex items-start justify-between gap-4">
            <div>
              <p className="font-medium">{u.titel}</p>
              <p className="text-xs text-ink/50">
                {new Date(u.datum).toLocaleDateString('nl-NL')} · verwerkt door{' '}
                {verwerktCount(u.id)}/{totalCount(u.id)} bedrijven
                {u.actie_vereist && <span className="tag bg-signal/10 text-signal ml-2">actie vereist</span>}
              </p>
              <p className="text-sm mt-2">{u.samenvatting}</p>
            </div>
            <form action={deleteLawUpdate}>
              <input type="hidden" name="id" value={u.id} />
              <button className="text-xs text-signal underline">Verwijder</button>
            </form>
          </div>
        ))}
      </section>
    </div>
  );
}
