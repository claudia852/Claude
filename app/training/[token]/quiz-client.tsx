'use client';

import { useState } from 'react';
import { submitQuiz, type QuizAnswer, type QuizResult } from './actions';

export interface ClientQuestion {
  bron: 'pool' | 'bedrijf';
  index: number;
  vraag: string;
  opties: string[];
}

interface Props {
  token: string;
  modules: { titel: string; content: string }[];
  vragen: ClientQuestion[];
  bedrijf: string;
  naam: string;
}

export default function TrainingClient({ token, modules, vragen, bedrijf, naam }: Props) {
  const [step, setStep] = useState(0); // 0..modules.length-1 = module, modules.length = quiz
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [result, setResult] = useState<QuizResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const totalSteps = modules.length + 1;
  const inQuiz = step === modules.length;
  const progress = Math.round(((result ? totalSteps : step) / totalSteps) * 100);

  async function handleSubmit() {
    setBusy(true);
    setError(null);
    try {
      const payload: QuizAnswer[] = vragen.map((v, i) => ({
        bron: v.bron,
        index: v.index,
        antwoord: answers[i] ?? -1,
      }));
      const r = await submitQuiz(token, payload);
      setResult(r);
      window.scrollTo(0, 0);
    } catch {
      setError('Er ging iets mis bij het versturen. Probeer het opnieuw.');
    } finally {
      setBusy(false);
    }
  }

  function retry() {
    setResult(null);
    setAnswers({});
    setStep(modules.length);
    window.scrollTo(0, 0);
  }

  return (
    <div className="max-w-2xl mx-auto px-6 py-12">
      <p className="text-xs font-bold uppercase tracking-[0.25em] text-accent mb-2">AI Compliant</p>
      <h1 className="text-2xl font-bold mb-1">AI-geletterdheidstraining</h1>
      <p className="text-sm text-ink/60 mb-6">
        {naam} · {bedrijf}
      </p>

      <div className="h-1 bg-ink/10 mb-10">
        <div className="h-1 bg-accent transition-all" style={{ width: `${progress}%` }} />
      </div>

      {result ? (
        <div className="grid gap-6">
          <div className={`card border-2 ${result.geslaagd ? 'border-accent' : 'border-signal'}`}>
            <p className="label">Jouw score</p>
            <p className="text-6xl font-bold">{result.score}%</p>
            {result.geslaagd ? (
              <div className="mt-4 grid gap-3">
                <p>
                  <strong>Geslaagd!</strong> Je bewijs van AI-geletterdheidstraining is uitgegeven
                  en per e-mail naar je toegestuurd.
                </p>
                {result.certificaatNummer && (
                  <div className="flex flex-wrap items-center gap-4">
                    <a href={`/api/certificates/${result.certificaatNummer}`} className="btn">
                      Download je bewijs (PDF)
                    </a>
                    <span className="text-sm text-ink/60">Nr. {result.certificaatNummer}</span>
                  </div>
                )}
              </div>
            ) : (
              <div className="mt-4 grid gap-3">
                <p>
                  Je hebt minimaal 80% nodig. Geen probleem — bekijk de feedback hieronder en
                  herkans direct.
                </p>
                <button onClick={retry} className="btn w-fit">
                  Direct herkansen
                </button>
              </div>
            )}
          </div>
          <div className="grid gap-2">
            {result.feedback.map((f, i) => (
              <div key={i} className="card py-3 text-sm flex gap-3">
                <span className={f.juist ? 'text-accent' : 'text-signal'}>
                  {f.juist ? '✓' : '✗'}
                </span>
                <div>
                  <p>{f.vraag}</p>
                  {!f.juist && f.toelichting && (
                    <p className="text-xs text-ink/50 mt-1">{f.toelichting}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : inQuiz ? (
        <div className="grid gap-6">
          <h2 className="text-xl font-bold">Toets — {vragen.length} vragen, slaaggrens 80%</h2>
          {vragen.map((v, i) => (
            <fieldset key={i} className="card">
              <legend className="sr-only">Vraag {i + 1}</legend>
              <p className="font-medium mb-3">
                {i + 1}. {v.vraag}
              </p>
              <div className="grid gap-2">
                {v.opties.map((o, oi) => (
                  <label
                    key={oi}
                    className={`flex items-start gap-2 text-sm border px-3 py-2 cursor-pointer ${
                      answers[i] === oi ? 'border-ink bg-ink/5' : 'border-ink/10'
                    }`}
                  >
                    <input
                      type="radio"
                      name={`q${i}`}
                      className="mt-0.5"
                      checked={answers[i] === oi}
                      onChange={() => setAnswers((a) => ({ ...a, [i]: oi }))}
                    />
                    {o}
                  </label>
                ))}
              </div>
            </fieldset>
          ))}
          {error && <p className="text-sm text-signal">{error}</p>}
          <button
            className="btn justify-center"
            disabled={busy || Object.keys(answers).length < vragen.length}
            onClick={handleSubmit}
          >
            {busy
              ? 'Nakijken…'
              : Object.keys(answers).length < vragen.length
                ? `Beantwoord alle vragen (${Object.keys(answers).length}/${vragen.length})`
                : 'Lever de toets in'}
          </button>
        </div>
      ) : (
        <div className="grid gap-6">
          <article className="card">
            <p className="label">
              Module {step + 1} van {modules.length}
            </p>
            <h2 className="text-xl font-bold mb-4">{modules[step].titel}</h2>
            <div className="text-sm leading-relaxed whitespace-pre-wrap">
              {modules[step].content.replace(/\*\*(.*?)\*\*/g, '$1')}
            </div>
          </article>
          <div className="flex justify-between">
            <button
              className="btn-outline"
              onClick={() => setStep((s) => Math.max(0, s - 1))}
              disabled={step === 0}
            >
              ← Vorige
            </button>
            <button className="btn" onClick={() => setStep((s) => s + 1)}>
              {step === modules.length - 1 ? 'Naar de toets →' : 'Volgende →'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
