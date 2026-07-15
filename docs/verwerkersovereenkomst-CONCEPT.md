# Verwerkersovereenkomst (DPA) — CONCEPT voor juristreview

> **Status: concept.** Dit template is opgesteld als startpunt voor de juristreview (±1 uur)
> en mag niet zonder die review met klanten worden gesloten.

**Partijen**

1. **Verwerkingsverantwoordelijke:** het klantbedrijf zoals vermeld in de bijbehorende
   overeenkomst/het abonnement ("Klant")
2. **Verwerker:** Next Layer Concepts, gevestigd te [adres], KvK [nummer] ("NLC"),
   handelend onder de productnaam AI Compliant

## 1. Onderwerp en duur

1.1 NLC verwerkt in opdracht van Klant persoonsgegevens via het platform AI Compliant,
uitsluitend ten behoeve van de in artikel 2 omschreven doeleinden.

1.2 Deze overeenkomst geldt zolang Klant gebruikmaakt van het platform en eindigt na
volledige verwijdering dan wel teruggave van de persoonsgegevens conform artikel 8.

## 2. Aard en doel van de verwerking

De verwerking omvat het registreren van medewerkers van Klant, het uitnodigen voor en
afnemen van AI-geletterdheidstrainingen (art. 4 EU AI Act), het vastleggen van
toetsresultaten, het uitgeven van deelnamebewijzen en het samenstellen van
compliance-rapportages.

## 3. Categorieën betrokkenen en persoonsgegevens

| Betrokkenen | Gegevens |
| --- | --- |
| Medewerkers van Klant | naam, zakelijk e-mailadres, functie, rolprofiel, dienstverbandstatus en -data |
| Medewerkers van Klant | trainingsvoortgang, toetsresultaten (scores, pogingen), certificaatgegevens |
| Beheerders van Klant | naam, zakelijk e-mailadres, inloggegevens (magic link, geen wachtwoorden) |

Er worden geen bijzondere categorieën persoonsgegevens verwerkt. Klant staat ervoor in
dat geen bijzondere of strafrechtelijke gegevens via vrije invoervelden worden aangeleverd.

## 4. Instructies en vertrouwelijkheid

4.1 NLC verwerkt uitsluitend op schriftelijke instructie van Klant (waaronder het gebruik
van het platform als zodanig), behoudens afwijkende wettelijke verplichtingen.

4.2 Personen die onder gezag van NLC persoonsgegevens verwerken zijn gebonden aan
geheimhouding.

## 5. Subverwerkers

Klant geeft algemene toestemming voor het inschakelen van de volgende subverwerkers:

| Subverwerker | Doel | Locatie |
| --- | --- | --- |
| Supabase (project in regio eu-central-1, Frankfurt) | database en authenticatie | EU |
| Netlify | hosting van de applicatie | zie juristreview: verwerkingslocatie CDN |
| Resend | verzending van transactionele e-mail | zie juristreview: EU-regio-instelling |
| Anthropic | generatie van concept-beleidsdocumenten op basis van intake-antwoorden (geen medewerkergegevens) | VS — zie juristreview: DPF/SCC's |

NLC informeert Klant vooraf over wijzigingen in subverwerkers; Klant kan binnen 14 dagen
gemotiveerd bezwaar maken.

> **Juristreview-punt:** doorgifte buiten de EER (Anthropic, evt. Netlify/Resend) borgen
> via adequaatheidsbesluit (EU-US DPF) of SCC's, en dit hier concreet benoemen.

## 6. Beveiliging

NLC treft passende technische en organisatorische maatregelen, waaronder: versleutelde
verbindingen (TLS), dataopslag binnen de EU (Supabase eu-central-1), toegangsbeperking
via row level security waarbij alle datatoegang server-side verloopt, wachtwoordloze
authenticatie (magic links), gescheiden omgevingen per klantbedrijf, logging van
beheerhandelingen (audit-log) en geheimenbeheer via omgevingsvariabelen.

## 7. Datalekken en bijstand

7.1 NLC informeert Klant zonder onredelijke vertraging, uiterlijk binnen 48 uur na
ontdekking, over een inbreuk in verband met persoonsgegevens, met de informatie die Klant
nodig heeft voor een eventuele melding aan de toezichthouder en betrokkenen.

7.2 NLC verleent redelijke bijstand bij verzoeken van betrokkenen (inzage, rectificatie,
verwijdering) en bij DPIA's, tegen redelijke kosten indien de inzet substantieel is.

## 8. Bewaartermijnen, teruggave en verwijdering

8.1 Certificaten en toetsresultaten blijven gedurende de looptijd bewaard als
compliance-bewijs; medewerkers die uit dienst treden worden gearchiveerd, niet verwijderd.

8.2 Na beëindiging levert NLC op verzoek een export (compliance-dossier) en verwijdert
vervolgens alle persoonsgegevens binnen 30 dagen, behoudens wettelijke bewaarplichten.

## 9. Audit

Klant mag maximaal eenmaal per jaar, na redelijke aankondiging, de naleving van deze
overeenkomst (laten) controleren. NLC kan volstaan met het aanleveren van relevante
documentatie en rapportages waar dat redelijkerwijs volstaat.

## 10. Aansprakelijkheid en slotbepalingen

> **Juristreview-punt:** aansprakelijkheidsregeling afstemmen op de hoofdovereenkomst /
> algemene voorwaarden; toepasselijk recht (Nederlands) en forumkeuze opnemen.

---

*Ondertekening door beide partijen; datum; bijlage met actuele subverwerkerslijst.*
