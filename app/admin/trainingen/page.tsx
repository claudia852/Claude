import { requirePlatformAdmin } from '@/lib/auth';
import { db } from '@/lib/supabase';
import type { Training } from '@/lib/types';
import { publishNewVersion, updateTrainingContent } from './actions';

export const dynamic = 'force-dynamic';

export default async function TrainingenPage() {
  await requirePlatformAdmin();
  const { data } = await db().from('trainings').select('*').order('created_at', { ascending: false });
  const trainings = (data ?? []) as Training[];

  return (
    <div className="grid gap-8">
      <div>
        <h1 className="text-3xl font-bold">Trainingsbeheer</h1>
        <p className="text-sm text-ink/60 mt-1">
          Bewerk modules en toetsvragen (JSON), of publiceer een nieuwe versie bij een
          wetswijziging. Draai <code>supabase/seed.sql</code> voor de basistraining 2026.1.
        </p>
      </div>

      {trainings.map((t) => (
        <details key={t.id} className="card" open={t.actief}>
          <summary className="cursor-pointer flex items-center gap-3">
            <span className="font-bold">{t.titel}</span>
            <span className="text-sm text-ink/50">v{t.versie}</span>
            {t.actief && <span className="tag bg-accent/10 text-accent">actief</span>}
            <span className="text-xs text-ink/40 ml-auto">
              {t.modules.length} modules · {t.vragen.length} vragen · geldig {t.geldig_maanden} mnd
            </span>
          </summary>

          <form action={updateTrainingContent} className="grid gap-3 mt-6">
            <input type="hidden" name="training_id" value={t.id} />
            <div className="grid grid-cols-[1fr_140px] gap-3">
              <div>
                <label className="label">Beschrijving</label>
                <input name="beschrijving" defaultValue={t.beschrijving ?? ''} className="input" />
              </div>
              <div>
                <label className="label">Geldig (maanden)</label>
                <input name="geldig_maanden" type="number" defaultValue={t.geldig_maanden} className="input" />
              </div>
            </div>
            <div>
              <label className="label">Modules (JSON: [{'{'}titel, content{'}'}])</label>
              <textarea name="modules" rows={10} className="input font-mono text-xs" defaultValue={JSON.stringify(t.modules, null, 2)} />
            </div>
            <div>
              <label className="label">Toetsvragen (JSON: [{'{'}vraag, opties[], juist, toelichting{'}'}])</label>
              <textarea name="vragen" rows={10} className="input font-mono text-xs" defaultValue={JSON.stringify(t.vragen, null, 2)} />
            </div>
            <button className="btn-outline w-fit">Inhoud opslaan (zelfde versie)</button>
          </form>

          <form action={publishNewVersion} className="mt-6 border-t border-ink/10 pt-4 flex flex-wrap items-end gap-3">
            <input type="hidden" name="training_id" value={t.id} />
            <div>
              <label className="label">Nieuwe versie (bij wetswijziging)</label>
              <input name="versie" placeholder="bijv. 2026.2" className="input w-40" />
            </div>
            <label className="flex items-center gap-2 text-sm pb-2">
              <input type="checkbox" name="markeer_hertraining" defaultChecked />
              Markeer bestaande certificaten als “hertraining aanbevolen”
            </label>
            <button className="btn">Publiceer nieuwe versie</button>
          </form>
        </details>
      ))}

      {trainings.length === 0 && (
        <p className="text-sm text-ink/40">
          Nog geen trainingen — draai <code>supabase/seed.sql</code> in de Supabase SQL-editor.
        </p>
      )}
    </div>
  );
}
