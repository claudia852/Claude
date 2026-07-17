'use client';

import { useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { createBrowserClient } from '@supabase/ssr';

function LoginForm() {
  const params = useSearchParams();
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const errorMessages: Record<string, string> = {
    'geen-toegang': 'Dit e-mailadres heeft geen toegang. Neem contact op met je beheerder.',
    'link-ongeldig': 'Deze inloglink is verlopen of al gebruikt. Vraag hieronder een nieuwe aan.',
    'auth-onbereikbaar':
      'De inlogserver is tijdelijk niet bereikbaar. Wacht een minuut en vraag een nieuwe link aan.',
  };
  const [error, setError] = useState<string | null>(
    errorMessages[params.get('error') ?? ''] ?? null
  );

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const supabase = createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
    });
    setBusy(false);
    if (error) setError(error.message);
    else setSent(true);
  }

  return (
    <main className="min-h-screen flex items-center justify-center px-6">
      <div className="w-full max-w-sm">
        <p className="text-xs font-bold uppercase tracking-[0.25em] text-accent mb-8">
          AI Compliant
        </p>
        <h1 className="text-2xl font-bold mb-2">Inloggen</h1>
        <p className="text-sm text-ink/60 mb-8">
          Geen wachtwoord nodig. Vul je e-mailadres in en je ontvangt een magic link.
        </p>
        {sent ? (
          <div className="card">
            <p className="text-sm">
              Check je inbox — we hebben een inloglink gestuurd naar <strong>{email}</strong>.
            </p>
          </div>
        ) : (
          <form onSubmit={submit} className="grid gap-4">
            <div>
              <label className="label" htmlFor="email">
                E-mailadres
              </label>
              <input
                id="email"
                type="email"
                required
                className="input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="naam@bedrijf.nl"
              />
            </div>
            {error && <p className="text-sm text-signal">{error}</p>}
            <button className="btn justify-center" disabled={busy}>
              {busy ? 'Versturen…' : 'Stuur magic link'}
            </button>
          </form>
        )}
      </div>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
