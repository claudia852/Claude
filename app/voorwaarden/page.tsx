import Link from 'next/link';

export default function VoorwaardenPage() {
  return (
    <main className="min-h-screen">
      <div className="max-w-2xl mx-auto px-6 py-16">
        <Link href="/" className="text-xs font-bold uppercase tracking-[0.25em] text-accent">
          AI Compliant
        </Link>
        <h1 className="text-3xl font-bold mt-6 mb-8">Algemene voorwaarden — particuliere training</h1>
        <div className="grid gap-5 text-sm leading-relaxed text-ink/80">
          <p>
            Deze voorwaarden gelden voor de aankoop van de individuele AI-geletterdheidstraining
            via deze website. Aanbieder: Next Layer Concepts, contact:
            claudia@nextlayerconcepts.com.
          </p>
          <p>
            <strong>Het product.</strong> Eén online training AI-geletterdheid (±60 minuten, 5
            modules) met afsluitende toets (slaaggrens 80%, onbeperkt herkansen) voor één
            deelnemer. Bij slagen ontvang je een persoonlijk bewijs van AI-geletterdheidstraining
            conform artikel 4 EU AI Act, als PDF met uniek nummer, 12 maanden geldig en online
            verifieerbaar. Dit is een bewijs van deelname en toetsing, geen door een
            overheidsinstantie erkend diploma, en het maakt een organisatie niet op zichzelf
            volledig compliant met de EU AI Act.
          </p>
          <p>
            <strong>Prijs en levering.</strong> De prijs bedraagt €12,99 inclusief btw, eenmalig.
            Na betaling ontvang je direct je persoonlijke trainingslink per e-mail. De link is
            persoonlijk en niet overdraagbaar.
          </p>
          <p>
            <strong>Herroepingsrecht.</strong> Je hebt bij digitale aankopen 14 dagen bedenktijd.
            Omdat de training direct na betaling wordt geleverd, vragen we bij het afrekenen je
            uitdrukkelijke instemming met directe levering en afstand van het herroepingsrecht.
            Lukt het starten van de training door een fout aan onze kant niet, dan ontvang je
            uiteraard je geld terug.
          </p>
          <p>
            <strong>Geldigheid en updates.</strong> Het bewijs is 12 maanden geldig. Bij relevante
            wijzigingen in de regelgeving kunnen we — als je daarvoor toestemming gaf — een
            bijscholingstraining tegen gereduceerd tarief aanbieden; je zit nergens aan vast.
          </p>
          <p>
            <strong>Aansprakelijkheid.</strong> De training is met zorg samengesteld maar vormt
            geen juridisch advies. Aansprakelijkheid is beperkt tot het aankoopbedrag.
          </p>
          <p>
            <strong>Privacy.</strong> Zie de <Link href="/privacy" className="underline">privacyverklaring</Link>{' '}
            voor hoe we met je gegevens omgaan.
          </p>
          <p className="text-xs text-ink/50">
            Versie: concept — wordt definitief na juridische review. Nederlands recht is van
            toepassing.
          </p>
        </div>
      </div>
    </main>
  );
}
