import Link from 'next/link';

export default function PrivacyPage() {
  return (
    <main className="min-h-screen">
      <div className="max-w-2xl mx-auto px-6 py-16">
        <Link href="/" className="text-xs font-bold uppercase tracking-[0.25em] text-accent">
          AI Compliant
        </Link>
        <h1 className="text-3xl font-bold mt-6 mb-8">Privacyverklaring</h1>
        <div className="grid gap-5 text-sm leading-relaxed text-ink/80">
          <p>
            AI Compliant is een product van Next Layer Concepts (contact:
            claudia@nextlayerconcepts.com). Wij verwerken persoonsgegevens van bedrijfsbeheerders
            en medewerkers van klantbedrijven (waarvoor het klantbedrijf verantwoordelijke is en
            wij verwerker zijn) en van particuliere deelnemers die zelf een training kopen
            (waarvoor wij verantwoordelijke zijn).
          </p>
          <p>
            <strong>Welke gegevens.</strong> Naam, e-mailadres en (voor medewerkers) functie;
            trainingsvoortgang, toetsresultaten en certificaatgegevens; bij particuliere aankopen
            de betaalstatus (de betaling zelf verloopt via Mollie; wij zien geen
            rekeninggegevens); technische logs van beheerhandelingen.
          </p>
          <p>
            <strong>Waarvoor.</strong> Het leveren van de training en het certificaat, het
            aantoonbaar maken van AI-geletterdheid (artikel 4 EU AI Act), verzending van
            functionele e-mails (uitnodiging, certificaat, verloopherinneringen) en — alleen met
            jouw toestemming — updates over gewijzigde AI-regelgeving en bijscholingsaanbod.
            Afmelden kan bij elke mail.
          </p>
          <p>
            <strong>Waar.</strong> Onze database en authenticatie draaien binnen de EU
            (Supabase, regio Frankfurt). E-mail via Resend, hosting via Netlify, betalingen via
            Mollie. Voor het genereren van beleidsdocumenten voor bedrijven gebruiken we de API
            van Anthropic; daarbij worden geen deelnemersgegevens verwerkt.
          </p>
          <p>
            <strong>Bewaartermijnen.</strong> Certificaten en toetsresultaten bewaren we zolang ze
            als compliance-bewijs dienen; voor particuliere deelnemers minimaal de
            geldigheidsduur van het certificaat. Je kunt verwijdering aanvragen via het
            contactadres — certificaatgegevens die als bewijs zijn afgegeven, worden dan
            geanonimiseerd waar volledige verwijdering het bewijs zou breken.
          </p>
          <p>
            <strong>Certificaatverificatie.</strong> Wie een certificaatnummer kent, kan de
            geldigheid, naam en trainingsversie zien op de publieke verificatiepagina. Dit dient
            de betrouwbaarheid van het bewijs richting werkgevers en derden.
          </p>
          <p>
            <strong>Jouw rechten.</strong> Inzage, rectificatie, verwijdering, beperking,
            overdraagbaarheid en bezwaar: mail claudia@nextlayerconcepts.com. Klachten kunnen ook
            bij de Autoriteit Persoonsgegevens.
          </p>
          <p className="text-xs text-ink/50">Versie: concept — wordt definitief na juridische review.</p>
        </div>
      </div>
    </main>
  );
}
