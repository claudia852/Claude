# AI Compliant

Complianceplatform voor MKB-bedrijven die AI gebruiken (deployers onder de EU AI Act).

**Kernbelofte:** altijd aantoonbaar compliant, ook als je team verandert.

- **Team & training** — medewerkers uitnodigen (los of via CSV), token-based training zonder account, toets (10 vragen, 80% drempel), certificaat-PDF met uniek nummer (`AIC-2026-XXX-001`) en publieke verificatie op `/verify/{nummer}`.
- **AI-register** — tools met risiconiveau, datacategorieën en DPA-status; incompleet = zichtbaar in de score.
- **Documenten** — AI-beleid en transparantieteksten, gegenereerd via de Claude API op basis van de intake, gereviewd en gepubliceerd door de platformbeheerder.
- **Compliance-score** — gewogen 0–100 (40% training, 25% register, 20% beleid, 15% wetsupdates) met één-zins-advies.
- **Wetsupdates** — centraal gepusht, per bedrijf status nieuw/gelezen/verwerkt.
- **Audit-export** — één PDF: voorblad met score, register, beleid, transparantieteksten, certificaten (incl. archief) en audit-log.
- **Reminders** — dagelijkse cron: 60/14 dagen voor certificaatverloop, 7 dagen na onafgeronde uitnodiging.

## Stack

Next.js (App Router) · Supabase (Postgres + magic link auth) · Resend · `@react-pdf/renderer` · Claude API (`claude-opus-4-8`) · Tailwind.

## Setup

1. **Supabase-project aanmaken** — kies een **EU-regio** (datalocatie-eis). Draai in de SQL-editor:
   - `supabase/schema.sql` (tabellen + RLS)
   - `supabase/seed.sql` (basistraining 2026.1: 5 modules, 25 toetsvragen)
2. **Auth** — in Supabase Auth: e-mail (magic link) aanzetten en de site-URL + `/auth/callback` als redirect-URL toevoegen.
3. **Env** — kopieer `.env.example` naar `.env.local` en vul alles in. `ADMIN_EMAILS` bepaalt wie het admin-panel ziet.
4. **Lokaal draaien:**
   ```bash
   npm install
   npm run dev
   ```
5. **Deploy** — Vercel (cron in `vercel.json`, zet `CRON_SECRET`) of Netlify (plan zelf een dagelijkse call naar `/api/cron/reminders` met `Authorization: Bearer $CRON_SECRET`).

## Flows (v1)

| Flow | Waar |
| --- | --- |
| A · Bedrijf onboarden | `/admin` → bedrijf aanmaken → intake → generator → review → publiceren → beheerder uitnodigen |
| B · Medewerker toevoegen | `/team` (los of CSV) → automatische uitnodigingsmail → `/training/{token}` |
| C · Uit dienst | `/team` → "Uit dienst" → archief-tab; certificaten blijven bewaard |
| D · Reminders | `GET /api/cron/reminders` (dagelijks, Bearer `CRON_SECRET`) |
| E · Wetsupdate | `/admin/updates` → verschijnt bij alle bedrijven |
| F · Audit-export | Dashboard-knop → `GET /api/export` |

## Juridische randjes

- Nergens "officieel erkend certificaat" — overal "bewijs van AI-geletterdheidstraining conform artikel 4 EU AI Act".
- Gegenereerde documenten dragen de disclaimer "opgesteld op basis van door u verstrekte informatie; vervangt geen juridisch advies".
- Verwerkersovereenkomst tussen NLC en klantbedrijven en een privacyverklaring op het platform zijn nodig vóór livegang (jurist-review).

---

*Overige bestanden in deze repo-root (`build_workspace.py`, `index.html`, e.d.) horen bij een eerder, losstaand Notion-project en staan los van dit platform.*
