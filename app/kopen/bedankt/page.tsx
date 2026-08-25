import Link from 'next/link';
import { db } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

export default async function BedanktPage({
  searchParams,
}: {
  searchParams: Promise<{ purchase?: string }>;
}) {
  const { purchase: purchaseId } = await searchParams;

  let status: string | null = null;
  if (purchaseId) {
    const { data } = await db()
      .from('purchases')
      .select('status')
      .eq('id', purchaseId)
      .maybeSingle();
    status = data?.status ?? null;
  }

  return (
    <main className="min-h-screen flex items-center justify-center px-6">
      <div className="card max-w-md text-center">
        <p className="text-xs font-bold uppercase tracking-[0.25em] text-accent mb-6">AI Compliant</p>
        {status === 'betaald' ? (
          <>
            <h1 className="text-2xl font-bold mb-3">Betaling gelukt 🎉</h1>
            <p className="text-sm text-ink/70">
              Je persoonlijke trainingslink is onderweg naar je inbox. Check ook je spamfolder.
              De training duurt ±60 minuten en je kunt op elk moment pauzeren — de link blijft werken.
            </p>
          </>
        ) : status === 'mislukt' ? (
          <>
            <h1 className="text-2xl font-bold mb-3">Betaling niet gelukt</h1>
            <p className="text-sm text-ink/70 mb-4">De betaling is geannuleerd of mislukt. Er is niets afgeschreven.</p>
            <Link href="/kopen" className="btn justify-center">Opnieuw proberen</Link>
          </>
        ) : (
          <>
            <h1 className="text-2xl font-bold mb-3">Betaling wordt verwerkt…</h1>
            <p className="text-sm text-ink/70">
              Dit duurt meestal enkele seconden. Ververs deze pagina, of check zo je inbox — zodra
              de betaling binnen is, ontvang je automatisch je trainingslink.
            </p>
          </>
        )}
      </div>
    </main>
  );
}
