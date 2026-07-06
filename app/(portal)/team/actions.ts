'use server';

import { revalidatePath } from 'next/cache';
import { db } from '@/lib/supabase';
import { requireCompanyAdmin } from '@/lib/auth';
import { logAudit } from '@/lib/audit';
import { sendTrainingInvite } from '@/lib/email';

async function activeTraining() {
  const { data } = await db()
    .from('trainings')
    .select('id')
    .eq('actief', true)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();
  return data?.id as string | undefined;
}

async function inviteEmployee(companyNaam: string, employeeId: string, naam: string, email: string) {
  const trainingId = await activeTraining();
  if (!trainingId) return;
  const { data: assignment } = await db()
    .from('training_assignments')
    .insert({ employee_id: employeeId, training_id: trainingId })
    .select()
    .single();
  if (assignment) {
    await sendTrainingInvite({
      to: email,
      naam,
      bedrijf: companyNaam,
      token: assignment.invite_token,
    });
  }
}

export async function addEmployee(formData: FormData) {
  const { company, admin } = await requireCompanyAdmin();
  const naam = String(formData.get('naam') ?? '').trim();
  const email = String(formData.get('email') ?? '').trim();
  const functie = String(formData.get('functie') ?? '').trim();
  const rol = formData.get('rol_profiel') === 'intensief' ? 'intensief' : 'basis';
  if (!naam || !email) return;

  const { data: employee, error } = await db()
    .from('employees')
    .insert({ company_id: company.id, naam, email, functie: functie || null, rol_profiel: rol })
    .select()
    .single();
  if (error || !employee) return;

  await logAudit(company.id, `Medewerker ${naam} toegevoegd`, admin.naam);
  await inviteEmployee(company.naam, employee.id, naam, email);
  revalidatePath('/team');
}

// CSV: naam;email;functie — één per regel
export async function importCsv(formData: FormData) {
  const { company, admin } = await requireCompanyAdmin();
  const raw = String(formData.get('csv') ?? '');
  const lines = raw
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  for (const line of lines) {
    const [naam, email, functie] = line.split(';').map((s) => s?.trim());
    if (!naam || !email || !email.includes('@')) continue;
    const { data: employee } = await db()
      .from('employees')
      .insert({ company_id: company.id, naam, email, functie: functie || null })
      .select()
      .single();
    if (employee) {
      await logAudit(company.id, `Medewerker ${naam} toegevoegd (CSV-import)`, admin.naam);
      await inviteEmployee(company.naam, employee.id, naam, email);
    }
  }
  revalidatePath('/team');
}

export async function resendInvite(formData: FormData) {
  const { company, admin } = await requireCompanyAdmin();
  const employeeId = String(formData.get('employee_id'));

  const { data: employee } = await db()
    .from('employees')
    .select('*')
    .eq('id', employeeId)
    .eq('company_id', company.id)
    .single();
  if (!employee) return;

  // Bestaande open uitnodiging hergebruiken, anders nieuwe aanmaken.
  const { data: open } = await db()
    .from('training_assignments')
    .select('*')
    .eq('employee_id', employeeId)
    .in('status', ['uitgenodigd', 'bezig'])
    .order('uitgenodigd_op', { ascending: false })
    .limit(1)
    .maybeSingle();

  if (open) {
    await sendTrainingInvite({
      to: employee.email,
      naam: employee.naam,
      bedrijf: company.naam,
      token: open.invite_token,
    });
  } else {
    await inviteEmployee(company.naam, employee.id, employee.naam, employee.email);
  }
  await logAudit(company.id, `Uitnodiging opnieuw gestuurd aan ${employee.naam}`, admin.naam);
  revalidatePath('/team');
}

export async function archiveEmployee(formData: FormData) {
  const { company, admin } = await requireCompanyAdmin();
  const employeeId = String(formData.get('employee_id'));
  const datum = String(formData.get('uit_dienst_datum') || new Date().toISOString().slice(0, 10));

  const { data: employee } = await db()
    .from('employees')
    .update({ status: 'uit_dienst', uit_dienst_datum: datum })
    .eq('id', employeeId)
    .eq('company_id', company.id)
    .select()
    .single();

  if (employee) {
    await logAudit(company.id, `Medewerker ${employee.naam} uit dienst (gearchiveerd)`, admin.naam);
  }
  revalidatePath('/team');
}
