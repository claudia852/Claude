import { db } from '@/lib/supabase';
import { certStatus } from '@/lib/types';

export const dynamic = 'force-dynamic';

export default async function VerifyPage({ params }: { params: Promise<{ nummer: string }> }) {
  const { nummer } = await params;

  const { data: cert } = await db()
    .from('certificates')
    .select('*, employees(naam, company_id), trainings(titel)')
    .eq('certificaat_nummer', decodeURIComponent(nummer))
    .maybeSingle();

  let companyNaam: string | null = null;
  if (cert?.employees?.company_id) {
    const { data: company } = await db()
      .from('companies')
      .select('naam, is_open_inschrijving')
      .eq('id', cert.employees.company_id)
      .single();
    companyNaam = company?.is_open_inschrijving
      ? 'Particuliere deelname'
      : (company?.naam ?? null);
  }

  const status = cert ? certStatus(cert.verloopdatum) : null;
  const geldig = status === 'geldig' || status === 'verloopt_binnenkort';

  return (
    <main className="min-h-screen flex items-center justify-center px-6">
      <div className="w-full max-w-md">
        <p className="text-xs font-bold uppercase tracking-[0.25em] text-accent mb-6">
          AI Compliant · Certificaatverificatie
        </p>
        {!cert ? (
          <div className="card border-2 border-signal">
            <p className="text-2xl font-bold text-signal mb-2">Niet gevonden</p>
            <p className="text-sm text-ink/60">
              Er bestaat geen bewijs met nummer <strong>{decodeURIComponent(nummer)}</strong>.
            </p>
          </div>
        ) : (
          <div className={`card border-2 ${geldig ? 'border-accent' : 'border-signal'}`}>
            <p className={`text-2xl font-bold mb-4 ${geldig ? 'text-accent' : 'text-signal'}`}>
              {geldig ? '✓ Geldig' : '✗ Verlopen'}
            </p>
            <dl className="grid gap-3 text-sm">
              <div>
                <dt className="label">Certificaatnummer</dt>
                <dd className="font-mono">{cert.certificaat_nummer}</dd>
              </div>
              <div>
                <dt className="label">Naam</dt>
                <dd>{cert.employees?.naam}</dd>
              </div>
              <div>
                <dt className="label">Bedrijf</dt>
                <dd>{companyNaam ?? '—'}</dd>
              </div>
              <div>
                <dt className="label">Training</dt>
                <dd>
                  {cert.trainings?.titel} (versie {cert.training_versie})
                </dd>
              </div>
              <div className="flex gap-8">
                <div>
                  <dt className="label">Uitgegeven</dt>
                  <dd>{new Date(cert.uitgiftedatum).toLocaleDateString('nl-NL')}</dd>
                </div>
                <div>
                  <dt className="label">Geldig tot</dt>
                  <dd>{new Date(cert.verloopdatum).toLocaleDateString('nl-NL')}</dd>
                </div>
              </div>
            </dl>
            <p className="text-xs text-ink/50 mt-6">
              Bewijs van AI-geletterdheidstraining conform artikel 4 EU AI Act. Dit is een bewijs
              van deelname en toetsing, geen door een overheidsinstantie erkend diploma.
            </p>
          </div>
        )}
      </div>
    </main>
  );
}
