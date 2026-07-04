import { requireCompanyAdmin } from '@/lib/auth';
import { db } from '@/lib/supabase';
import type { RegisterItem } from '@/lib/types';
import { addRegisterItem, deleteRegisterItem, updateRegisterItem } from './actions';

export const dynamic = 'force-dynamic';

const DATA_OPTIES = ['klantdata', 'persoonsgegevens', 'intern', 'geen'];

const riskUitleg: Record<string, string> = {
  minimaal: 'Alledaags gebruik zoals spamfilters of tekstsuggesties. Geen bijzondere verplichtingen.',
  beperkt: 'Bijv. chatbots of gegenereerde content richting klanten. Transparantieplicht: maak duidelijk dat het AI is.',
  hoog: 'Bijv. AI bij werving/selectie, kredietbeoordeling of toegang tot diensten. Strenge eisen — gebruik alleen na zorgvuldige beoordeling.',
};

function ItemForm({ item }: { item?: RegisterItem }) {
  const action = item ? updateRegisterItem : addRegisterItem;
  return (
    <form action={action} className="grid gap-3">
      {item && <input type="hidden" name="id" value={item.id} />}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="label">Toolnaam</label>
          <input name="tool_naam" required defaultValue={item?.tool_naam} className="input" />
        </div>
        <div>
          <label className="label">Aanbieder</label>
          <input name="aanbieder" defaultValue={item?.aanbieder ?? ''} className="input" />
        </div>
      </div>
      <div>
        <label className="label">Doel van gebruik</label>
        <input name="doel_van_gebruik" defaultValue={item?.doel_van_gebruik ?? ''} className="input" />
      </div>
      <div>
        <label className="label">Risiconiveau (EU AI Act)</label>
        <select name="risiconiveau" defaultValue={item?.risiconiveau ?? ''} className="input">
          <option value="">— kies —</option>
          {Object.entries(riskUitleg).map(([k, v]) => (
            <option key={k} value={k} title={v}>
              {k} — {v.slice(0, 60)}…
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className="label">Welke data gaat erin?</label>
        <div className="flex flex-wrap gap-4 text-sm">
          {DATA_OPTIES.map((o) => (
            <label key={o} className="flex items-center gap-1.5">
              <input
                type="checkbox"
                name="data_categorien"
                value={o}
                defaultChecked={item?.data_categorien?.includes(o)}
              />
              {o}
            </label>
          ))}
        </div>
      </div>
      <div>
        <label className="label">Verwerkersovereenkomst (DPA)</label>
        <select name="dpa_status" defaultValue={item?.dpa_status ?? ''} className="input">
          <option value="">— kies —</option>
          <option value="aanwezig">Aanwezig</option>
          <option value="niet_nodig">Niet nodig (geen persoonsgegevens/klantdata)</option>
          <option value="ontbreekt">Ontbreekt (actie nodig)</option>
        </select>
      </div>
      <button className="btn justify-center">{item ? 'Opslaan' : 'Tool toevoegen'}</button>
    </form>
  );
}

export default async function RegisterPage() {
  const { company } = await requireCompanyAdmin();
  const { data } = await db()
    .from('ai_register_items')
    .select('*')
    .eq('company_id', company.id)
    .order('tool_naam');
  const items = (data ?? []) as RegisterItem[];

  return (
    <div className="grid gap-10">
      <div>
        <h1 className="text-3xl font-bold">AI-register</h1>
        <p className="text-sm text-ink/60 mt-1 max-w-2xl">
          Alle AI-tools die jullie gebruiken, met risiconiveau, datacategorieën en DPA-status. Een
          compleet register is de kern van aantoonbaar AI-beheer.
        </p>
      </div>

      <section className="grid gap-4">
        {items.map((item) => (
          <details key={item.id} className="card">
            <summary className="cursor-pointer flex flex-wrap items-center gap-3 list-none">
              <span className="font-bold">{item.tool_naam}</span>
              <span className="text-sm text-ink/50">{item.aanbieder}</span>
              <span className="ml-auto flex gap-2">
                {item.risiconiveau ? (
                  <span
                    className={`tag ${
                      item.risiconiveau === 'hoog'
                        ? 'bg-signal/10 text-signal'
                        : item.risiconiveau === 'beperkt'
                          ? 'bg-warn/10 text-warn'
                          : 'bg-accent/10 text-accent'
                    }`}
                  >
                    {item.risiconiveau}
                  </span>
                ) : (
                  <span className="tag bg-ink/5 text-ink/50">risico ontbreekt</span>
                )}
                {item.dpa_status === 'ontbreekt' && (
                  <span className="tag bg-signal/10 text-signal">DPA ontbreekt</span>
                )}
              </span>
            </summary>
            <div className="mt-6 border-t border-ink/10 pt-6">
              <ItemForm item={item} />
              <form action={deleteRegisterItem} className="mt-3 text-right">
                <input type="hidden" name="id" value={item.id} />
                <button className="text-xs text-signal underline">Verwijderen</button>
              </form>
            </div>
          </details>
        ))}
        {items.length === 0 && (
          <p className="text-ink/40 text-sm">Nog geen tools geregistreerd.</p>
        )}
      </section>

      <section className="card max-w-2xl">
        <h2 className="font-bold mb-1">Tool toevoegen</h2>
        <p className="text-xs text-ink/50 mb-4">
          Drie vragen bepalen het risiconiveau: communiceert de tool met klanten (→ minstens
          beperkt)? Beslist of adviseert de tool over mensen — sollicitaties, krediet, toegang (→
          hoog)? Anders: minimaal.
        </p>
        <ItemForm />
      </section>
    </div>
  );
}
