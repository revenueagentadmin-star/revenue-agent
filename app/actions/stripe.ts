'use server';

import { stripe } from '@/lib/stripe';
import { headers } from 'next/headers';

export async function createSubscriptionCheckout(priceId: string) {
  const headersList = await headers();
  const origin = headersList.get('origin');

  const session = await stripe.checkout.sessions.create({
    mode: 'subscription',
    payment_method_types: ['card'],
    line_items: [
      {
        price: priceId,
        quantity: 1,
      },
    ],
    success_url: `${origin}/dashboard?success=true&session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}/pricing?canceled=true`,
  });

  return { url: session.url };
}
