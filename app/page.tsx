import Link from 'next/link';

export default function Home() {
  return (
    <main className="min-h-screen flex flex-col">
      <header className="border-b border-ink/10">
        <div className="max-w-5xl mx-auto px-6 py-5 flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-[0.25em] text-accent">
            AI Compliant
          </span>
          <Link href="/login" className="btn-outline">
            Inloggen
          </Link>
        </div>
      </header>
      <section className="flex-1 flex items-center">
        <div className="max-w-5xl mx-auto px-6 py-24 grid gap-10">
          <h1 className="text-5xl md:text-6xl font-bold leading-tight max-w-3xl">
            Altijd aantoonbaar compliant, ook als je team verandert.
          </h1>
          <p className="text-lg text-ink/70 max-w-2xl">
            AI Compliant regelt de deployer-verplichtingen onder de EU AI Act voor het MKB:
            AI-geletterdheidstraining (art. 4), een actueel AI-register, AI-beleid en een
            compliance-dossier op één knop.
          </p>
          <div className="flex flex-wrap gap-4">
            <Link href="/login" className="btn">
              Naar de beheeromgeving
            </Link>
            <Link href="/kopen" className="btn-outline">
              Voor jezelf? Koop de training — €12,99
            </Link>
          </div>
        </div>
      </section>
      <footer className="border-t border-ink/10">
        <div className="max-w-5xl mx-auto px-6 py-6 text-xs text-ink/50">
          Een product van Next Layer Concepts · Data wordt opgeslagen binnen de EU
        </div>
      </footer>
    </main>
  );
}
