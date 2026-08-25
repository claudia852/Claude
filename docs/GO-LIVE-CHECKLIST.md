# Go-live checklist AI Compliant

Stand: 15 juli 2026. ✅ = klaar · 👤 = actie Claudia · ⏳ = kan later, vóór de pilots.

## Klaar

- ✅ Platform gebouwd, op `main`, en live op https://ai-compliant.netlify.app (deploy "ready")
- ✅ Supabase-project `training-2026` (EU/Frankfurt): schema, seed-training 2026.1, RLS dicht (0 policies, geverifieerd)
- ✅ Magic link-login aan; URL Configuration ingevuld (site-URL + `/auth/callback`)
- ✅ Netlify: repo gekoppeld aan `main` (auto-deploy), alle 9 env-vars gezet, dagelijkse reminder-cron (07:00 UTC)
- ✅ Claude-generator end-to-end getest (register + beleid + transparantieteksten, incl. disclaimer)
- ✅ Certificaat-PDF-rendering getest
- ✅ Conceptdocumenten voor juristreview: `docs/verwerkersovereenkomst-CONCEPT.md` en `docs/privacyverklaring-CONCEPT.md`

## Nu doen (blokkeert de testronde)

1. 👤 **Supabase custom SMTP** — Project Settings → Authentication → SMTP Settings:
   host `smtp.resend.com`, port `465`, user `resend`, password = Resend API key,
   sender `onboarding@resend.dev` / "AI Compliant". Daarna onder Authentication →
   Rate Limits de e-maillimiet verruimen (bijv. 30/uur). Lost "email rate limit exceeded" op.
2. 👤 **Testronde als pilotklant nul** — inloggen op /login → bedrijf aanmaken → intake →
   genereren → publiceren → beheerder → medewerker → training + toets → certificaat +
   /verify → uit dienst → compliance-dossier downloaden.
   *Let op: tot het Resend-domein geverifieerd is komen mails alleen aan op
   claudia@nextlayerconcepts.com.*

## Particuliere verkoop (€12,99 — website/LinkedIn/Instagram)

- ✅ Koop-flow gebouwd: `/kopen` (landing + checkout), Mollie-betaling, webhook die na
  betaling automatisch de deelnemer aanmaakt en de trainingslink mailt, particulier
  certificaat (zonder bedrijfsvermelding, nummerreeks AIC-jjjj-IND-xxx), `/voorwaarden`
  en `/privacy` (concept, juristreview)
- 👤 **Migratie draaien**: `supabase/migration-particulier.sql` in de Supabase SQL-editor
- 👤 **Mollie-account** aanmaken (mollie.com) → API key (eerst test_, later live_) als
  `MOLLIE_API_KEY` in Netlify → redeploy
- 👤 Resend-domeinverificatie is hiervoor een harde eis (mails moeten bij kopers aankomen)
- ⚠️ Adverteer feitelijk: "de plicht geldt sinds 2 feb 2025 en moet aantoonbaar zijn" —
  nooit "verplichte audit komt eraan" of "officieel erkend certificaat"

## Vóór de pilots (GroenWoon, Kyto, OriGENE)

- ⏳ 👤 **Resend-domeinverificatie** — DNS-records toevoegen (Resend → Domains), daarna
  `EMAIL_FROM` in Netlify wijzigen naar `AI Compliant <noreply@nextlayerconcepts.com>`
- ⏳ 👤 **Juristreview (±1 uur)** — de twee conceptdocumenten in `docs/`; daarna DPA laten
  meetekenen door pilotklanten en de privacyverklaring op het platform plaatsen
- ⏳ 👤 **Keys roteren** — Supabase service_role, Resend en Anthropic keys zijn tijdens de
  setup door chat/screenshots gegaan; eenmalig roteren en de Netlify-env-vars bijwerken
- ⏳ Eigen domein koppelen (optioneel): bijv. app.aicompliant.nl → Netlify → daarna ook
  Supabase URL Configuration en `NEXT_PUBLIC_APP_URL` bijwerken

## Afspraken uit de spec (ter herinnering)

- Pilotprijs €250 eenmalig, 3 bedrijven, t/m 15 augustus; tegenprestatie: feedbackgesprek
  + referentie; daarna €39/maand jaar 1
- Nergens "officieel erkend certificaat" — altijd "bewijs van AI-geletterdheidstraining
  conform artikel 4 EU AI Act" (zo geïmplementeerd)
