'use server';

import { redirect } from 'next/navigation';
import { db } from '@/lib/supabase';
import { createMolliePayment } from '@/lib/mollie';

export async function startPurchase(formData: FormData) {
  const naam = String(formData.get('naam') ?? '').trim();
  const email = String(formData.get('email') ?? '').trim().toLowerCase();
  const herroeping = formData.get('herroeping_afstand') === 'on';
  const optin = formData.get('marketing_optin') === 'on';

  if (!naam || !email || !email.includes('@')) {
    redirect('/kopen?error=invoer');
  }
  if (!herroeping) {
    // Vereist voor directe digitale levering (herroepingsrecht-afstand).
    redirect('/kopen?error=herroeping');
  }

  const { data: purchase, error } = await db()
    .from('purchases')
    .insert({ naam, email, marketing_optin: optin, herroeping_afstand: true })
    .select()
    .single();
  if (error || !purchase) redirect('/kopen?error=server');

  let checkoutUrl: string;
  try {
    const payment = await createMolliePayment({ purchaseId: purchase.id, email });
    await db().from('purchases').update({ mollie_payment_id: payment.id }).eq('id', purchase.id);
    checkoutUrl = payment.checkoutUrl;
  } catch (e) {
    console.error('startPurchase:', e);
    redirect('/kopen?error=betaling');
  }

  redirect(checkoutUrl);
}
