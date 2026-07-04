import { db } from '@/lib/supabase';
import type { QuizQuestion, Training } from '@/lib/types';
import TrainingClient, { type ClientQuestion } from './quiz-client';

export const dynamic = 'force-dynamic';

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export default async function TrainingPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const client = db();

  const { data: assignment } = await client
    .from('training_assignments')
    .select('*')
    .eq('invite_token', token)
    .maybeSingle();

  if (!assignment) {
    return (
      <main className="min-h-screen flex items-center justify-center px-6">
        <div className="card max-w-md">
          <h1 className="font-bold mb-2">Link niet gevonden</h1>
          <p className="text-sm text-ink/60">
            Deze trainingslink is niet (meer) geldig. Vraag je beheerder om een nieuwe uitnodiging.
          </p>
        </div>
      </main>
    );
  }

  const [{ data: employee }, { data: training }] = await Promise.all([
    client.from('employees').select('*').eq('id', assignment.employee_id).single(),
    client.from('trainings').select('*').eq('id', assignment.training_id).single(),
  ]);
  const { data: company } = await client
    .from('companies')
    .select('naam, beleid_vragen')
    .eq('id', employee!.company_id)
    .single();

  // Eerste keer geopend → status 'bezig'.
  if (assignment.status === 'uitgenodigd') {
    await client
      .from('training_assignments')
      .update({ status: 'bezig', gestart_op: new Date().toISOString() })
      .eq('id', assignment.id);
  }

  const t = training as Training;
  const pool = (t.vragen ?? []) as QuizQuestion[];
  const bedrijfsVragen = ((company?.beleid_vragen ?? []) as QuizQuestion[]).slice(0, 2);

  // Toets: vraag 1-2 uit het bedrijfsbeleid (indien ingevuld), rest willekeurig uit de pool van 25.
  const poolCount = 10 - bedrijfsVragen.length;
  const poolPick = shuffle(pool.map((q, index) => ({ q, index }))).slice(0, poolCount);

  const vragen: ClientQuestion[] = [
    ...bedrijfsVragen.map((q, index) => ({
      bron: 'bedrijf' as const,
      index,
      vraag: q.vraag,
      opties: q.opties,
    })),
    ...poolPick.map(({ q, index }) => ({
      bron: 'pool' as const,
      index,
      vraag: q.vraag,
      opties: q.opties,
    })),
  ];

  return (
    <main className="min-h-screen">
      <TrainingClient
        token={token}
        modules={t.modules}
        vragen={vragen}
        bedrijf={company?.naam ?? ''}
        naam={employee!.naam}
      />
    </main>
  );
}
