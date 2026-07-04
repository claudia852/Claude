-- ============================================================
-- AI Compliant — databaseschema v1
-- Draai dit in de Supabase SQL-editor (kies een EU-regio project!)
-- ============================================================

create extension if not exists "pgcrypto";

-- ------------------------------------------------------------
-- Bedrijven (klanten)
-- ------------------------------------------------------------
create table if not exists companies (
  id uuid primary key default gen_random_uuid(),
  naam text not null,
  bedrijfscode text not null unique, -- korte code voor certificaatnummers, bijv. GRW
  kvk_nummer text,
  logo_url text,
  contactpersoon_naam text not null,
  contactpersoon_email text not null,
  plan text not null default 'starter' check (plan in ('starter','team','groot')),
  status text not null default 'pilot' check (status in ('actief','pilot','gepauzeerd')),
  sector text,
  intake jsonb,                 -- antwoorden op de intakevragenlijst
  beleid_vragen jsonb,          -- bedrijfsspecifieke toetsvragen (vraag 1-2)
  cert_volgnummer int not null default 0, -- teller voor certificaatnummers
  created_at timestamptz not null default now()
);

-- ------------------------------------------------------------
-- Bedrijfsbeheerders (magic link login via Supabase Auth)
-- ------------------------------------------------------------
create table if not exists company_admins (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references companies(id) on delete cascade,
  naam text not null,
  email text not null unique,
  created_at timestamptz not null default now()
);

-- ------------------------------------------------------------
-- Medewerkers (geen account; token-based training)
-- ------------------------------------------------------------
create table if not exists employees (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references companies(id) on delete cascade,
  naam text not null,
  email text not null,
  functie text,
  rol_profiel text not null default 'basis' check (rol_profiel in ('basis','intensief')),
  status text not null default 'actief' check (status in ('actief','uit_dienst')),
  in_dienst_datum date default current_date,
  uit_dienst_datum date,
  created_at timestamptz not null default now()
);
create index if not exists employees_company_idx on employees(company_id);

-- ------------------------------------------------------------
-- Trainingen (beheerd door Claudia; versiebeheer)
-- ------------------------------------------------------------
create table if not exists trainings (
  id uuid primary key default gen_random_uuid(),
  titel text not null,
  versie text not null,               -- bijv. "2026.1"
  beschrijving text,
  geldig_maanden int not null default 12,
  modules jsonb not null default '[]'::jsonb,  -- [{titel, content, verdieping?}]
  vragen jsonb not null default '[]'::jsonb,   -- pool van 25 [{vraag, opties[], juist(index), toelichting}]
  actief boolean not null default true,
  created_at timestamptz not null default now()
);

-- ------------------------------------------------------------
-- Trainingsuitnodigingen / voortgang
-- ------------------------------------------------------------
create table if not exists training_assignments (
  id uuid primary key default gen_random_uuid(),
  employee_id uuid not null references employees(id) on delete cascade,
  training_id uuid not null references trainings(id),
  status text not null default 'uitgenodigd' check (status in ('uitgenodigd','bezig','geslaagd','verlopen')),
  uitgenodigd_op timestamptz not null default now(),
  gestart_op timestamptz,
  afgerond_op timestamptz,
  invite_token text not null unique default encode(gen_random_bytes(24), 'hex'),
  reminder_7_sent boolean not null default false
);
create index if not exists assignments_employee_idx on training_assignments(employee_id);

-- ------------------------------------------------------------
-- Toetspogingen (alles bewaren: bewijs van inspanning)
-- ------------------------------------------------------------
create table if not exists quiz_attempts (
  id uuid primary key default gen_random_uuid(),
  assignment_id uuid not null references training_assignments(id) on delete cascade,
  score int not null,
  geslaagd boolean not null,
  antwoorden jsonb not null,
  datum timestamptz not null default now()
);

-- ------------------------------------------------------------
-- Certificaten (nooit verwijderen; audit trail)
-- ------------------------------------------------------------
create table if not exists certificates (
  id uuid primary key default gen_random_uuid(),
  certificaat_nummer text not null unique, -- AIC-2026-GRW-007
  employee_id uuid not null references employees(id),
  training_id uuid not null references trainings(id),
  training_versie text not null,
  uitgiftedatum date not null default current_date,
  verloopdatum date not null,
  hertraining_aanbevolen boolean not null default false,
  reminder_60_sent boolean not null default false,
  reminder_14_sent boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists certificates_employee_idx on certificates(employee_id);

-- ------------------------------------------------------------
-- AI-register
-- ------------------------------------------------------------
create table if not exists ai_register_items (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references companies(id) on delete cascade,
  tool_naam text not null,
  aanbieder text,
  doel_van_gebruik text,
  risiconiveau text check (risiconiveau in ('minimaal','beperkt','hoog')),
  data_categorien text[] not null default '{}', -- klantdata / persoonsgegevens / intern / geen
  dpa_status text check (dpa_status in ('aanwezig','niet_nodig','ontbreekt')),
  laatst_gecontroleerd_op date,
  created_at timestamptz not null default now()
);
create index if not exists register_company_idx on ai_register_items(company_id);

-- ------------------------------------------------------------
-- Beleid & transparantieteksten
-- ------------------------------------------------------------
create table if not exists policies (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references companies(id) on delete cascade,
  type text not null check (type in ('ai_beleid','transparantieteksten')),
  versie int not null default 1,
  inhoud text not null,               -- markdown; PDF wordt on-demand gegenereerd
  gegenereerd_op timestamptz not null default now(),
  status text not null default 'actueel' check (status in ('actueel','verouderd','concept'))
);
create index if not exists policies_company_idx on policies(company_id);

-- ------------------------------------------------------------
-- Wetsupdates (centraal gepusht door Claudia)
-- ------------------------------------------------------------
create table if not exists law_updates (
  id uuid primary key default gen_random_uuid(),
  titel text not null,
  datum date not null default current_date,
  samenvatting text not null,
  inhoud text,
  actie_vereist boolean not null default false,
  nieuwe_training_id uuid references trainings(id), -- optioneel: gekoppelde hertraining
  created_at timestamptz not null default now()
);

create table if not exists company_update_status (
  company_id uuid not null references companies(id) on delete cascade,
  law_update_id uuid not null references law_updates(id) on delete cascade,
  status text not null default 'nieuw' check (status in ('nieuw','gelezen','verwerkt')),
  primary key (company_id, law_update_id)
);

-- ------------------------------------------------------------
-- Audit-log (zelf ook bewijs van actief beheer)
-- ------------------------------------------------------------
create table if not exists audit_log (
  id uuid primary key default gen_random_uuid(),
  company_id uuid references companies(id) on delete cascade,
  actie text not null,
  wie text not null,
  timestamp timestamptz not null default now()
);
create index if not exists audit_company_idx on audit_log(company_id);

-- ------------------------------------------------------------
-- Beveiliging: alle toegang loopt via de server (service role).
-- RLS aan + geen policies = anon key kan nergens bij.
-- ------------------------------------------------------------
alter table companies enable row level security;
alter table company_admins enable row level security;
alter table employees enable row level security;
alter table trainings enable row level security;
alter table training_assignments enable row level security;
alter table quiz_attempts enable row level security;
alter table certificates enable row level security;
alter table ai_register_items enable row level security;
alter table policies enable row level security;
alter table law_updates enable row level security;
alter table company_update_status enable row level security;
alter table audit_log enable row level security;
