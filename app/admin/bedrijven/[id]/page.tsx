import { requirePlatformAdmin } from '@/lib/auth';
import { db } from '@/lib/supabase';
import type { Company, Policy } from '@/lib/types';
import {
  addCompanyAdmin,
  publishPolicy,
  runGenerator,
  saveIntake,
  savePolicyDraft,
  setCompanyStatus,
} from '../../actions';

export const dynamic = 'force-dynamic';
export const maxDuration = 300; // generator-call kan enkele minuten duren

const INTAKE_VRAGEN: { key: string; vraag: string; hint?: string }[] = [
  { key: 'ai_tools', vraag: 'Welke AI-tools gebruiken jullie (of willen jullie gaan gebruiken)?', hint: 'bijv. ChatGPT, Copilot, Gemini, transcriptietools' },
  { key: 'aantal_medewerkers', vraag: 'Hoeveel medewerkers werken er (met AI)?' },
  { key: 'chatbot', vraag: 'Staat er een chatbot of AI-assistent op de website?' },
  { key: 'klantdata', vraag: 'Werken medewerkers met klantdata of persoonsgegevens in hun dagelijkse werk?' },
  { key: 'gebruik', vraag: 'Waarvoor wordt AI vooral gebruikt?', hint: 'bijv. teksten, offertes, e-mail, analyse, code' },
  { key: 'zorgen', vraag: 'Zijn er specifieke zorgen of eerdere incidenten?' },
];

export default async function BedrijfDetail({ params }: { params: Promise<{ id: string }> }) {
  await requirePlatformAdmin();
  const { id } = await params;
  const client = db();

  const { data } = await client.from('companies').select('*').eq('id', id).single();
  if (!data) return <p>Bedrijf niet gevonden.</p>;
  const company = data as Company;

  const [{ data: admins }, { data: policies }, { count: registerCount }, { count: employeeCount }] =
    await Promise.all([
      client.from('company_admins').select('*').eq('company_id', id),
      client.from('policies').select('*').eq('company_id', id).order('versie', { ascending: false }),
      client.from('ai_register_items').select('id', { count: 'exact', head: true }).eq('company_id', id),
      client.from('employees').select('id', { count: 'exact', head: true }).eq('company_id', id),
    ]);

  const allPolicies = (policies ?? []) as Policy[];
  const concepts = allPolicies.filter((p) => p.status === 'concept');

  return (
    <div className="grid gap-10">
      <div className="flex items-start justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-bold">{company.naam}</h1>
          <p className="text-sm text-ink/60 mt-1">
            Code {company.bedrijfscode} · {company.plan} · {employeeCount ?? 0} medewerkers ·{' '}
            {registerCount ?? 0} register-items ·{' '}
            <a className="underline" href={`/api/export?company_id=${company.id}`}>
              dossier-export
            </a>
          </p>
        </div>
        <form action={setCompanyStatus} className="flex gap-2 items-center">
          <input type="hidden" name="company_id" value={company.id} />
          <select name="status" defaultValue={company.status} className="input w-auto">
            <option value="pilot">Pilot</option>
            <option value="actief">Actief</option>
            <option value="gepauzeerd">Gepauzeerd</option>
          </select>
          <button className="btn-outline">Opslaan</button>
        </form>
      </div>

      {/* Stap 2 — Intake */}
      <section className="card">
        <h2 className="font-bold mb-1">1 · Intake</h2>
        <p className="text-xs text-ink/50 mb-4">
          Vul de intake in (of neem de antwoorden van de klant over). Dit is de input voor de
          generator.
        </p>
        <form action={saveIntake} className="grid gap-4">
          <input type="hidden" name="company_id" value={company.id} />
          {INTAKE_VRAGEN.map((q) => (
            <div key={q.key}>
              <label className="label">
                {q.vraag}
                {q.hint ? ` (${q.hint})` : ''}
              </label>
              <textarea
                name={`intake_${q.key}`}
                rows={2}
                className="input"
                defaultValue={company.intake?.[q.key] ?? ''}
              />
            </div>
          ))}
          <button className="btn-outline justify-center">Intake opslaan</button>
        </form>
      </section>

      {/* Stap 3 — Generator */}
      <section className="card">
        <h2 className="font-bold mb-1">2 · Generator (Claude)</h2>
        <p className="text-xs text-ink/50 mb-4">
          Genereert een concept-AI-register (alleen als het register nog leeg is), een
          concept-AI-beleid en transparantieteksten op basis van de intake. Duurt 1–3 minuten.
        </p>
        <form action={runGenerator}>
          <input type="hidden" name="company_id" value={company.id} />
          <button className="btn" disabled={!company.intake}>
            {company.intake ? 'Genereer concepten' : 'Vul eerst de intake in'}
          </button>
        </form>
      </section>

      {/* Stap 4 — Review & publiceren */}
      <section className="grid gap-4">
        <h2 className="font-bold">3 · Review &amp; publiceren</h2>
        {concepts.length === 0 && (
          <p className="text-sm text-ink/40">Geen openstaande concepten.</p>
        )}
        {concepts.map((p) => (
          <details key={p.id} className="card" open>
            <summary className="cursor-pointer font-medium">
              Concept: {p.type === 'ai_beleid' ? 'AI-beleid' : 'Transparantieteksten'} v{p.versie}
            </summary>
            <form action={savePolicyDraft} className="grid gap-3 mt-4">
              <input type="hidden" name="policy_id" value={p.id} />
              <textarea name="inhoud" rows={18} className="input font-mono text-xs" defaultValue={p.inhoud} />
              <button className="btn-outline w-fit">Wijzigingen opslaan</button>
            </form>
            <form action={publishPolicy} className="mt-2">
              <input type="hidden" name="policy_id" value={p.id} />
              <button className="btn">Publiceer naar klant (zet op actueel)</button>
            </form>
          </details>
        ))}
        {allPolicies.filter((p) => p.status !== 'concept').length > 0 && (
          <div className="text-sm text-ink/60">
            Gepubliceerd:{' '}
            {allPolicies
              .filter((p) => p.status === 'actueel')
              .map((p) => `${p.type === 'ai_beleid' ? 'AI-beleid' : 'Transparantie'} v${p.versie}`)
              .join(' · ') || 'nog niets'}
          </div>
        )}
      </section>

      {/* Stap 5 — Beheerder */}
      <section className="card max-w-xl">
        <h2 className="font-bold mb-1">4 · Bedrijfsbeheerder</h2>
        <p className="text-xs text-ink/50 mb-4">
          De beheerder logt in met een magic link en beheert team, register en documenten.
        </p>
        {(admins ?? []).map((a) => (
          <p key={a.id} className="text-sm mb-2">
            ✓ {a.naam} — {a.email}
          </p>
        ))}
        <form action={addCompanyAdmin} className="grid grid-cols-[1fr_1fr_auto] gap-2 mt-2">
          <input type="hidden" name="company_id" value={company.id} />
          <input name="naam" placeholder="Naam" required className="input" />
          <input name="email" type="email" placeholder="E-mail" required className="input" />
          <button className="btn">Uitnodigen</button>
        </form>
      </section>
    </div>
  );
}
