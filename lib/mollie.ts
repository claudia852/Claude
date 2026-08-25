// Mollie-integratie via de REST API (geen SDK nodig).
// Vereist env MOLLIE_API_KEY (test_... of live_...).

const MOLLIE_API = 'https://api.mollie.com/v2';

export const PRIJS_EUR = '12.99'; // inclusief 21% btw

interface MolliePayment {
  id: string;
  status: string; // open | canceled | pending | expired | failed | paid
  metadata: { purchase_id?: string } | null;
  _links?: { checkout?: { href: string } };
}

function appUrl() {
  return process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
}

export async function createMolliePayment(opts: {
  purchaseId: string;
  email: string;
}): Promise<{ id: string; checkoutUrl: string }> {
  const res = await fetch(`${MOLLIE_API}/payments`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.MOLLIE_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      amount: { currency: 'EUR', value: PRIJS_EUR },
      description: 'AI-geletterdheidstraining (art. 4 EU AI Act) — 1 deelnemer',
      redirectUrl: `${appUrl()}/kopen/bedankt?purchase=${opts.purchaseId}`,
      webhookUrl: `${appUrl()}/api/mollie/webhook`,
      metadata: { purchase_id: opts.purchaseId },
      billingEmail: opts.email,
    }),
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Mollie-betaling aanmaken mislukt (${res.status}): ${body.slice(0, 300)}`);
  }

  const payment = (await res.json()) as MolliePayment;
  const checkoutUrl = payment._links?.checkout?.href;
  if (!checkoutUrl) throw new Error('Mollie gaf geen checkout-URL terug.');
  return { id: payment.id, checkoutUrl };
}

export async function getMolliePayment(paymentId: string): Promise<MolliePayment> {
  const res = await fetch(`${MOLLIE_API}/payments/${paymentId}`, {
    headers: { Authorization: `Bearer ${process.env.MOLLIE_API_KEY}` },
  });
  if (!res.ok) throw new Error(`Mollie-betaling ophalen mislukt (${res.status})`);
  return (await res.json()) as MolliePayment;
}
