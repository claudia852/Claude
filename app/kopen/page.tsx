import Link from 'next/link';
import { startPurchase } from './actions';

export const dynamic = 'force-dynamic';

const errorMessages: Record<string, string> = {
  invoer: 'Vul je naam en een geldig e-mailadres in.',
  herroeping: 'Vink de toestemming voor directe levering aan om af te kunnen rekenen.',
  betaling: 'De betaalpagina kon niet worden gestart. Probeer het over een minuut opnieuw.',
  server: 'Er ging iets mis. Probeer het opnieuw.',
};

export default async function KopenPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;

  return (
    <main className="min-h-screen">
      <header className="border-b border-ink/10">
        <div className="max-w-5xl mx-auto px-6 py-5 flex items-center justify-between">
          <Link href="/" className="text-xs font-bold uppercase tracking-[0.25em] text-accent">
            AI Compliant
          </Link>
          <span className="text-sm text-ink/50">Voor bedrijven? <Link href="/" className="underline">Bekijk het platform</Link></span>
        </div>
      </header>

      <section className="max-w-5xl mx-auto px-6 py-16 grid md:grid-cols-2 gap-12">
        <div>
          <p className="tag bg-accent/10 text-accent mb-4">Artikel 4 EU AI Act — geldt sinds 2 februari 2025</p>
          <h1 className="text-4xl md:text-5xl font-bold leading-tight mb-6">
            Werk je met AI? Regel vandaag je bewijs van AI-geletterdheid.
          </h1>
          <p className="text-lg text-ink/70 mb-6">
            De EU AI Act verplicht organisaties ervoor te zorgen dat iedereen die met AI werkt
            voldoende AI-geletterd is. Met deze training van ±60 minuten leer je wat wel en niet
            mag, en ontvang je direct een persoonlijk, online verifieerbaar bewijs van deelname.
          </p>
          <ul className="grid gap-3 text-sm">
            <li>✓ 5 modules: wat AI kan, de wet, veilig datagebruik, output controleren, incidenten</li>
            <li>✓ Toets van 10 vragen (slaaggrens 80%, onbeperkt herkansen)</li>
            <li>✓ Persoonlijk certificaat-PDF met uniek nummer, 12 maanden geldig</li>
            <li>✓ Door iedereen te verifiëren via onze publieke verificatiepagina</li>
            <li>✓ Direct starten — geen account nodig, alles via één persoonlijke link</li>
          </ul>
          <p className="text-xs text-ink/50 mt-6 max-w-md">
            Dit is een bewijs van AI-geletterdheidstraining conform artikel 4 EU AI Act — waardevol
            bewijs voor jou en je werkgever, geen door een overheidsinstantie erkend diploma. De
            volledige naleving van een organisatie vraagt meer (AI-register, beleid); daarvoor is
            ons bedrijvenplatform.
          </p>
        </div>

        <div className="card h-fit">
          <div className="flex items-baseline gap-2 mb-1">
            <span className="text-4xl font-bold">€12,99</span>
            <span className="text-sm text-ink/50">incl. btw · eenmalig · 1 deelnemer</span>
          </div>
          <p className="text-xs text-ink/50 mb-6">Direct na betaling ontvang je je persoonlijke trainingslink per e-mail.</p>
          <form action={startPurchase} className="grid gap-4">
            <div>
              <label className="label" htmlFor="naam">Volledige naam (komt op het certificaat)</label>
              <input id="naam" name="naam" required className="input" />
            </div>
            <div>
              <label className="label" htmlFor="email">E-mailadres</label>
              <input id="email" name="email" type="email" required className="input" />
            </div>
            <label className="flex items-start gap-2 text-xs text-ink/70">
              <input type="checkbox" name="herroeping_afstand" className="mt-0.5" />
              <span>
                Ik wil direct toegang tot de training en stem in met levering binnen de
                bedenktijd. Ik doe daarmee afstand van mijn herroepingsrecht.
              </span>
            </label>
            <label className="flex items-start gap-2 text-xs text-ink/70">
              <input type="checkbox" name="marketing_optin" className="mt-0.5" />
              <span>
                Houd me per e-mail op de hoogte van wijzigingen in AI-regelgeving en
                bijscholingstrainingen (afmelden kan altijd).
              </span>
            </label>
            {error && <p className="text-sm text-signal">{errorMessages[error] ?? errorMessages.server}</p>}
            <button className="btn justify-center">Afrekenen via Mollie</button>
            <p className="text-xs text-ink/40">
              Door af te rekenen ga je akkoord met de{' '}
              <Link href="/voorwaarden" className="underline">voorwaarden</Link> en de{' '}
              <Link href="/privacy" className="underline">privacyverklaring</Link>.
            </p>
          </form>
        </div>
      </section>

      <footer className="border-t border-ink/10">
        <div className="max-w-5xl mx-auto px-6 py-6 text-xs text-ink/50 flex gap-6">
          <span>Een product van Next Layer Concepts</span>
          <Link href="/voorwaarden" className="underline">Voorwaarden</Link>
          <Link href="/privacy" className="underline">Privacy</Link>
        </div>
      </footer>
    </main>
  );
}
