import { Resend } from 'resend';

function appUrl() {
  return process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
}

async function send(to: string, subject: string, html: string) {
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.log(`[email uit — geen RESEND_API_KEY] aan: ${to} | ${subject}`);
    return;
  }
  const resend = new Resend(key);
  const from = process.env.EMAIL_FROM || 'AI Compliant <onboarding@resend.dev>';
  const { error } = await resend.emails.send({ from, to, subject, html });
  if (error) console.error('Resend fout:', error);
}

const wrap = (body: string) => `
  <div style="font-family: Helvetica, Arial, sans-serif; max-width: 560px; margin: 0 auto; color: #111;">
    <p style="font-size: 13px; letter-spacing: 2px; text-transform: uppercase; color: #0a5c36; font-weight: bold;">AI Compliant</p>
    ${body}
    <hr style="border: none; border-top: 1px solid #e5e5e5; margin: 32px 0 16px;" />
    <p style="font-size: 12px; color: #888;">Dit bericht is verstuurd via AI Compliant, het complianceplatform van Next Layer Concepts.</p>
  </div>`;

const button = (href: string, label: string) =>
  `<p style="margin: 24px 0;"><a href="${href}" style="background: #111; color: #fff; padding: 12px 24px; text-decoration: none; font-size: 14px;">${label}</a></p>`;

export async function sendTrainingInvite(opts: {
  to: string;
  naam: string;
  bedrijf: string;
  token: string;
}) {
  const link = `${appUrl()}/training/${opts.token}`;
  await send(
    opts.to,
    `Uitnodiging: AI-geletterdheidstraining voor ${opts.bedrijf}`,
    wrap(`
      <h2 style="font-weight: normal;">Beste ${opts.naam},</h2>
      <p>${opts.bedrijf} nodigt je uit voor de AI-geletterdheidstraining (artikel 4 EU AI Act).
      De training duurt ongeveer 45–60 minuten en sluit af met een korte toets van 10 vragen.</p>
      <p>Je hebt geen account nodig — de link hieronder is persoonlijk.</p>
      ${button(link, 'Start de training')}
      <p style="font-size: 13px; color: #555;">Bij een score van 80% of hoger ontvang je direct je bewijs van deelname. Herkansen kan onbeperkt.</p>
    `)
  );
}

export async function sendTrainingReminder(opts: {
  to: string;
  naam: string;
  bedrijf: string;
  token: string;
}) {
  const link = `${appUrl()}/training/${opts.token}`;
  await send(
    opts.to,
    `Herinnering: rond je AI-training af voor ${opts.bedrijf}`,
    wrap(`
      <h2 style="font-weight: normal;">Beste ${opts.naam},</h2>
      <p>Je bent uitgenodigd voor de AI-geletterdheidstraining, maar hebt deze nog niet afgerond.
      Het kost ongeveer 45–60 minuten.</p>
      ${button(link, 'Ga verder met de training')}
    `)
  );
}

export async function sendCertificate(opts: {
  to: string;
  naam: string;
  bedrijf: string;
  nummer: string;
}) {
  const link = `${appUrl()}/api/certificates/${opts.nummer}`;
  const verify = `${appUrl()}/verify/${opts.nummer}`;
  await send(
    opts.to,
    `Je bewijs van AI-geletterdheidstraining (${opts.nummer})`,
    wrap(`
      <h2 style="font-weight: normal;">Gefeliciteerd, ${opts.naam}!</h2>
      <p>Je hebt de AI-geletterdheidstraining van ${opts.bedrijf} succesvol afgerond.</p>
      <p>Certificaatnummer: <strong>${opts.nummer}</strong></p>
      ${button(link, 'Download je bewijs (PDF)')}
      <p style="font-size: 13px; color: #555;">Derden kunnen de geldigheid controleren via <a href="${verify}">${verify}</a>.</p>
    `)
  );
}

export async function sendExpiryWarning(opts: {
  to: string;
  onderwerp: string;
  regels: string[];
  cta?: { href: string; label: string };
}) {
  await send(
    opts.to,
    opts.onderwerp,
    wrap(`
      <h2 style="font-weight: normal;">${opts.onderwerp}</h2>
      <ul>${opts.regels.map((r) => `<li>${r}</li>`).join('')}</ul>
      ${opts.cta ? button(opts.cta.href, opts.cta.label) : ''}
    `)
  );
}

export async function sendAdminWelcome(opts: { to: string; naam: string; bedrijf: string }) {
  const link = `${appUrl()}/login`;
  await send(
    opts.to,
    `Welkom bij AI Compliant — beheeromgeving voor ${opts.bedrijf}`,
    wrap(`
      <h2 style="font-weight: normal;">Beste ${opts.naam},</h2>
      <p>Voor ${opts.bedrijf} is een beheeromgeving aangemaakt op AI Compliant.
      Hier beheer je het team, het AI-register, het AI-beleid en download je met één knop het compliance-dossier.</p>
      <p>Inloggen gaat zonder wachtwoord: vul je e-mailadres in en je ontvangt een magic link.</p>
      ${button(link, 'Log in')}
    `)
  );
}
