import Stripe from 'stripe';
import { env } from '../env';

interface OrderItem {
  product: {
    name: string;
  };
  unit_price_MAD: number;
  qty: number;
}

export class StripeService {
  private stripe: Stripe;

  constructor() {
    this.stripe = new Stripe(env.STRIPE_SECRET_KEY, {
      apiVersion: '2025-09-30.clover',
    });
  }

  async createCheckoutSession(orderId: string, total_MAD: number, orderItems: OrderItem[]) {
    const lineItems = orderItems.map(item => ({
      price_data: {
        currency: 'mad',
        product_data: {
          name: item.product.name,
        },
        unit_amount: item.unit_price_MAD * 100, // Convert to cents
      },
      quantity: item.qty,
    }));

    const session = await this.stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: lineItems,
      mode: 'payment',
      success_url: `${env.APP_URL}/orders/${orderId}?payment=success`,
      cancel_url: `${env.APP_URL}/orders/${orderId}?payment=cancelled`,
      metadata: {
        orderId,
      },
    });

    return session;
  }

  async constructWebhookEvent(payload: string | Buffer, signature: string) {
    return this.stripe.webhooks.constructEvent(
      payload,
      signature,
      env.STRIPE_WEBHOOK_SECRET
    );
  }

  getStripe() {
    return this.stripe;
  }
}

export const stripeService = new StripeService();
