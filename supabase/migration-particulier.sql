-- ============================================================
-- Migratie: particuliere verkoop (open inschrijving, €12,99)
-- Draai dit in de Supabase SQL-editor ná schema.sql + seed.sql.
-- ============================================================

-- Systeembedrijf voor losse deelnemers (vaste UUID, wordt door de code gebruikt).
alter table companies add column if not exists is_open_inschrijving boolean not null default false;

insert into companies (id, naam, bedrijfscode, contactpersoon_naam, contactpersoon_email, plan, status, is_open_inschrijving)
values (
  'a11e0000-0000-4000-8000-000000000001',
  'Particuliere deelnemers',
  'IND',
  'Next Layer Concepts',
  'claudia@nextlayerconcepts.com',
  'starter',
  'actief',
  true
)
on conflict (id) do nothing;

-- Aankopen (Mollie). Elke rij = één checkout-poging.
create table if not exists purchases (
  id uuid primary key default gen_random_uuid(),
  naam text not null,
  email text not null,
  bedrag_cents int not null default 1299,
  mollie_payment_id text unique,
  status text not null default 'open' check (status in ('open','betaald','mislukt')),
  marketing_optin boolean not null default false,
  herroeping_afstand boolean not null default false, -- expliciet afgezien van bedenktijd (digitale levering)
  employee_id uuid references employees(id),
  created_at timestamptz not null default now()
);
create index if not exists purchases_email_idx on purchases(email);

alter table purchases enable row level security;
