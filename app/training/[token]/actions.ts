'use server';

import { db } from '@/lib/supabase';
import { issueCertificate } from '@/lib/certificates';
import { sendCertificate } from '@/lib/email';
import { logAudit } from '@/lib/audit';
import type { Company, Employee, QuizQuestion, Training } from '@/lib/types';

export interface QuizAnswer {
  bron: 'pool' | 'bedrijf';
  index: number; // index in de bronvragenlijst
  antwoord: number; // gekozen optie
}

export interface QuizResult {
  score: number;
  geslaagd: boolean;
  certificaatNummer?: string;
  feedback: { vraag: string; juist: boolean; toelichting?: string }[];
}

const DREMPEL = 80;

export async function submitQuiz(token: string, answers: QuizAnswer[]): Promise<QuizResult> {
  const client = db();

  const { data: assignment } = await client
    .from('training_assignments')
    .select('*')
    .eq('invite_token', token)
    .single();
  if (!assignment) throw new Error('Uitnodiging niet gevonden.');

  const [{ data: employee }, { data: training }] = await Promise.all([
    client.from('employees').select('*').eq('id', assignment.employee_id).single(),
    client.from('trainings').select('*').eq('id', assignment.training_id).single(),
  ]);
  if (!employee || !training) throw new Error('Training niet gevonden.');

  const { data: company } = await client
    .from('companies')
    .select('*')
    .eq('id', employee.company_id)
    .single();
  if (!company) throw new Error('Bedrijf niet gevonden.');

  const pool = (training.vragen ?? []) as QuizQuestion[];
  const bedrijfsVragen = (company.beleid_vragen ?? []) as QuizQuestion[];

  const feedback = answers.map((a) => {
    const q = a.bron === 'bedrijf' ? bedrijfsVragen[a.index] : pool[a.index];
    const juist = !!q && q.juist === a.antwoord;
    return { vraag: q?.vraag ?? '', juist, toelichting: q?.toelichting };
  });

  const score = answers.length === 0 ? 0 : Math.round((feedback.filter((f) => f.juist).length / answers.length) * 100);
  const geslaagd = score >= DREMPEL;

  // Elke poging bewaren (bewijs van inspanning).
  await client.from('quiz_attempts').insert({
    assignment_id: assignment.id,
    score,
    geslaagd,
    antwoorden: answers,
  });

  let certificaatNummer: string | undefined;

  if (geslaagd && assignment.status !== 'geslaagd') {
    await client
      .from('training_assignments')
      .update({ status: 'geslaagd', afgerond_op: new Date().toISOString() })
      .eq('id', assignment.id);

    const cert = await issueCertificate({
      employee: employee as Employee,
      training: training as Training,
      company: company as Company,
    });
    certificaatNummer = cert.certificaat_nummer;

    await sendCertificate({
      to: employee.email,
      naam: employee.naam,
      bedrijf: company.naam,
      nummer: cert.certificaat_nummer,
    });
  } else if (geslaagd) {
    // Al eerder geslaagd; geen nieuw certificaat bij een extra poging.
    const { data: existing } = await client
      .from('certificates')
      .select('certificaat_nummer')
      .eq('employee_id', employee.id)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();
    certificaatNummer = existing?.certificaat_nummer;
  } else {
    await logAudit(company.id, `Toetspoging ${employee.naam}: ${score}% (niet geslaagd)`, 'systeem');
  }

  return { score, geslaagd, certificaatNummer, feedback };
}
