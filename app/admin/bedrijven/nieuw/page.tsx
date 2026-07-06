import { requirePlatformAdmin } from '@/lib/auth';
import { createCompany } from '../../actions';

export const dynamic = 'force-dynamic';

export default async function NieuwBedrijf() {
  await requirePlatformAdmin();
  return (
    <div className="max-w-xl">
      <h1 className="text-3xl font-bold mb-8">Bedrijf aanmaken</h1>
      <form action={createCompany} className="card grid gap-4">
        <div>
          <label className="label">Bedrijfsnaam</label>
          <input name="naam" required className="input" />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label">Bedrijfscode (3 letters, voor certificaatnrs)</label>
            <input name="bedrijfscode" maxLength={4} placeholder="bijv. GRW" className="input uppercase" />
          </div>
          <div>
            <label className="label">KvK-nummer (optioneel)</label>
            <input name="kvk_nummer" className="input" />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label">Contactpersoon</label>
            <input name="contactpersoon_naam" required className="input" />
          </div>
          <div>
            <label className="label">E-mail contactpersoon</label>
            <input name="contactpersoon_email" type="email" required className="input" />
          </div>
        </div>
        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="label">Plan</label>
            <select name="plan" className="input">
              <option value="starter">Starter</option>
              <option value="team">Team</option>
              <option value="groot">Groot</option>
            </select>
          </div>
          <div>
            <label className="label">Status</label>
            <select name="status" className="input">
              <option value="pilot">Pilot</option>
              <option value="actief">Actief</option>
              <option value="gepauzeerd">Gepauzeerd</option>
            </select>
          </div>
          <div>
            <label className="label">Sector</label>
            <input name="sector" className="input" placeholder="bijv. vastgoed" />
          </div>
        </div>
        <button className="btn justify-center">Aanmaken → naar intake</button>
      </form>
    </div>
  );
}
