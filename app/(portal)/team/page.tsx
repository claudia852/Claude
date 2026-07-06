import Link from 'next/link';
import { requireCompanyAdmin } from '@/lib/auth';
import { db } from '@/lib/supabase';
import { certStatus, type Certificate, type Employee, type TrainingAssignment } from '@/lib/types';
import { addEmployee, archiveEmployee, importCsv, resendInvite } from './actions';

export const dynamic = 'force-dynamic';

const statusTint: Record<string, string> = {
  geldig: 'bg-accent/10 text-accent',
  verloopt_binnenkort: 'bg-warn/10 text-warn',
  verlopen: 'bg-signal/10 text-signal',
  geen: 'bg-ink/5 text-ink/50',
};

function certInfo(certs: Certificate[], assignments: TrainingAssignment[], employeeId: string) {
  const own = certs
    .filter((c) => c.employee_id === employeeId)
    .sort((a, b) => b.verloopdatum.localeCompare(a.verloopdatum));
  if (own.length > 0) {
    const status = certStatus(own[0].verloopdatum);
    return {
      status,
      label:
        status === 'geldig'
          ? 'Geldig'
          : status === 'verloopt_binnenkort'
            ? 'Verloopt binnenkort'
            : 'Verlopen',
      verloopt: own[0].verloopdatum,
      hertraining: own[0].hertraining_aanbevolen,
    };
  }
  const open = assignments.find(
    (a) => a.employee_id === employeeId && ['uitgenodigd', 'bezig'].includes(a.status)
  );
  return {
    status: 'geen',
    label: open ? (open.status === 'bezig' ? 'Bezig met training' : 'Uitgenodigd') : 'Niet getraind',
    verloopt: null,
    hertraining: false,
  };
}

export default async function TeamPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const { company } = await requireCompanyAdmin();
  const { tab } = await searchParams;
  const showArchive = tab === 'archief';

  const [{ data: employees }, { data: certs }, { data: assignments }] = await Promise.all([
    db()
      .from('employees')
      .select('*')
      .eq('company_id', company.id)
      .order('naam'),
    db()
      .from('certificates')
      .select('*, employees!inner(company_id)')
      .eq('employees.company_id', company.id),
    db()
      .from('training_assignments')
      .select('*, employees!inner(company_id)')
      .eq('employees.company_id', company.id),
  ]);

  const all = (employees ?? []) as Employee[];
  const rows = all.filter((e) => (showArchive ? e.status === 'uit_dienst' : e.status === 'actief'));
  const today = new Date().toISOString().slice(0, 10);

  return (
    <div className="grid gap-10">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-bold">Team</h1>
          <p className="text-sm text-ink/60 mt-1">
            {all.filter((e) => e.status === 'actief').length} actieve medewerkers ·{' '}
            {all.filter((e) => e.status === 'uit_dienst').length} in archief
          </p>
        </div>
        <div className="flex gap-2 text-sm">
          <Link
            href="/team"
            className={`px-4 py-2 border ${!showArchive ? 'bg-ink text-white border-ink' : 'border-ink/20'}`}
          >
            Actief
          </Link>
          <Link
            href="/team?tab=archief"
            className={`px-4 py-2 border ${showArchive ? 'bg-ink text-white border-ink' : 'border-ink/20'}`}
          >
            Archief
          </Link>
        </div>
      </div>

      <section className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left border-b border-ink/10">
              <th className="py-2 pr-4 font-normal label">Naam</th>
              <th className="py-2 pr-4 font-normal label">Functie</th>
              <th className="py-2 pr-4 font-normal label">Rolprofiel</th>
              <th className="py-2 pr-4 font-normal label">Certificaat</th>
              <th className="py-2 pr-4 font-normal label">Verloopt</th>
              <th className="py-2 font-normal label">Acties</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((e) => {
              const info = certInfo((certs ?? []) as Certificate[], (assignments ?? []) as TrainingAssignment[], e.id);
              return (
                <tr key={e.id} className="border-b border-ink/5 align-top">
                  <td className="py-3 pr-4">
                    <div className="font-medium">{e.naam}</div>
                    <div className="text-xs text-ink/50">{e.email}</div>
                  </td>
                  <td className="py-3 pr-4">{e.functie ?? '—'}</td>
                  <td className="py-3 pr-4 capitalize">{e.rol_profiel}</td>
                  <td className="py-3 pr-4">
                    <span className={`tag ${statusTint[info.status]}`}>{info.label}</span>
                    {info.hertraining && (
                      <span className="tag bg-warn/10 text-warn ml-1">Hertraining aanbevolen</span>
                    )}
                  </td>
                  <td className="py-3 pr-4">{info.verloopt ?? '—'}</td>
                  <td className="py-3">
                    {e.status === 'actief' ? (
                      <div className="flex flex-wrap gap-3 text-xs">
                        <form action={resendInvite}>
                          <input type="hidden" name="employee_id" value={e.id} />
                          <button className="underline hover:text-accent">
                            Uitnodiging sturen
                          </button>
                        </form>
                        <form action={archiveEmployee} className="flex gap-1 items-center">
                          <input type="hidden" name="employee_id" value={e.id} />
                          <input
                            type="date"
                            name="uit_dienst_datum"
                            defaultValue={today}
                            className="border border-ink/20 px-1 py-0.5 text-xs"
                          />
                          <button className="underline hover:text-signal">Uit dienst</button>
                        </form>
                      </div>
                    ) : (
                      <span className="text-xs text-ink/40">
                        Uit dienst per {e.uit_dienst_datum}
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
            {rows.length === 0 && (
              <tr>
                <td colSpan={6} className="py-8 text-center text-ink/40">
                  {showArchive ? 'Het archief is leeg.' : 'Nog geen medewerkers toegevoegd.'}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </section>

      {!showArchive && (
        <div className="grid md:grid-cols-2 gap-6">
          <section className="card">
            <h2 className="font-bold mb-4">Medewerker toevoegen</h2>
            <form action={addEmployee} className="grid gap-3">
              <div>
                <label className="label">Naam</label>
                <input name="naam" required className="input" />
              </div>
              <div>
                <label className="label">E-mailadres</label>
                <input name="email" type="email" required className="input" />
              </div>
              <div>
                <label className="label">Functie</label>
                <input name="functie" className="input" />
              </div>
              <div>
                <label className="label">Rolprofiel</label>
                <select name="rol_profiel" className="input">
                  <option value="basis">Basis — incidentele AI-gebruiker</option>
                  <option value="intensief">Intensief — dagelijks / beslissingsondersteunend</option>
                </select>
              </div>
              <button className="btn justify-center">Toevoegen &amp; uitnodigen</button>
              <p className="text-xs text-ink/50">
                De medewerker ontvangt direct een persoonlijke trainingslink per e-mail.
              </p>
            </form>
          </section>

          <section className="card">
            <h2 className="font-bold mb-4">CSV-import</h2>
            <form action={importCsv} className="grid gap-3">
              <div>
                <label className="label">Eén medewerker per regel: naam;email;functie</label>
                <textarea
                  name="csv"
                  rows={7}
                  className="input font-mono text-xs"
                  placeholder={'Jan Jansen;jan@bedrijf.nl;Adviseur\nSanne Visser;sanne@bedrijf.nl;Officemanager'}
                />
              </div>
              <button className="btn justify-center">Importeren &amp; uitnodigen</button>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}
