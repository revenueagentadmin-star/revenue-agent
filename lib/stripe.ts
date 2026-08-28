import Stripe from 'stripe';

let stripeClient: Stripe | null = null;

export function getStripe(): Stripe {
  if (!stripeClient) {
    const key = process.env.STRIPE_SECRET_KEY || 'sk_test_placeholder_key_for_build';
    stripeClient = new Stripe(key, {
      typescript: true,
    });
  }
  return stripeClient;
}

export const stripe = new Proxy({} as Stripe, {
  get(_, prop: string | symbol) {
    const client = getStripe();
    const val = Reflect.get(client, prop);
    return typeof val === 'function' ? val.bind(client) : val;
  },
});


