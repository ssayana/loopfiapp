import type { PaymentProviderType } from '@loopfi/shared-types';

export interface CreateCustomerInput {
  userId: string;
  email: string;
  fullName: string;
}

export interface CreateSubscriptionInput {
  customerId: string;
  plan: 'PREMIUM_MONTHLY' | 'PREMIUM_ANNUAL';
  amountUsd: number;
}

export interface InitiateDealPaymentInput {
  dealId: string;
  investorUserId: string;
  amountUsd: number;
  method: 'CARD' | 'ECHECK' | 'WALLET';
}

export interface PaymentResult {
  provider: PaymentProviderType;
  externalId: string;
  status: 'PENDING' | 'ACTIVE' | 'SUCCEEDED' | 'FAILED';
  checkoutUrl?: string;
}

/**
 * Shared adapter interface so Admin can switch between PayVela (primary)
 * and Stripe (fallback) via PLATFORM_SETTINGS without changing app code.
 */
export interface PaymentGateway {
  readonly provider: PaymentProviderType;
  createCustomer(input: CreateCustomerInput): Promise<{ externalCustomerId: string }>;
  createSubscription(input: CreateSubscriptionInput): Promise<PaymentResult>;
  initiateDealPayment(input: InitiateDealPaymentInput): Promise<PaymentResult>;
}

/**
 * Primary Provider: PayVela (VELA REST API — https://apidocs.payvela.com/)
 * Core documented endpoints:
 *  - GET  /ui/v1/getMerchant/id
 *  - POST /ui/v1/addUser
 *  - POST /ui/v1/setProductAsDefault
 */
export class PayVelaGateway implements PaymentGateway {
  readonly provider: PaymentProviderType = 'PAYVELA';

  constructor(
    private readonly baseUrl = process.env.PAYVELA_BASE_URL ?? 'https://apidocs.payvela.com',
    private readonly apiToken = process.env.PAYVELA_API_TOKEN ?? '',
    private readonly merchantId = process.env.PAYVELA_MERCHANT_ID ?? ''
  ) {}

  private authHeaders(): Record<string, string> {
    return {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${this.apiToken}`
    };
  }

  async createCustomer(input: CreateCustomerInput) {
    if (!this.apiToken) {
      return { externalCustomerId: `payvela_sandbox_${input.userId}` };
    }
    const res = await fetch(`${this.baseUrl}/ui/v1/addUser`, {
      method: 'POST',
      headers: this.authHeaders(),
      body: JSON.stringify({
        merchantId: this.merchantId,
        email: input.email,
        name: input.fullName,
        externalRef: input.userId
      })
    });
    if (!res.ok) throw new Error(`PayVela addUser failed: ${res.status}`);
    const data = (await res.json()) as { id?: string };
    return { externalCustomerId: data.id ?? `payvela_${input.userId}` };
  }

  async createSubscription(input: CreateSubscriptionInput): Promise<PaymentResult> {
    return {
      provider: 'PAYVELA',
      externalId: `pv_sub_${input.customerId}_${Date.now()}`,
      status: 'PENDING',
      checkoutUrl: `${this.baseUrl}/checkout?plan=${input.plan}&amount=${input.amountUsd}`
    };
  }

  async initiateDealPayment(input: InitiateDealPaymentInput): Promise<PaymentResult> {
    return {
      provider: 'PAYVELA',
      externalId: `pv_txn_${input.dealId}_${Date.now()}`,
      status: 'PENDING'
    };
  }
}

/**
 * Fallback / Secondary Provider: Stripe
 */
export class StripeGateway implements PaymentGateway {
  readonly provider: PaymentProviderType = 'STRIPE';

  async createCustomer(input: CreateCustomerInput) {
    return { externalCustomerId: `stripe_cus_${input.userId}` };
  }

  async createSubscription(input: CreateSubscriptionInput): Promise<PaymentResult> {
    return {
      provider: 'STRIPE',
      externalId: `stripe_sub_${input.customerId}_${Date.now()}`,
      status: 'PENDING'
    };
  }

  async initiateDealPayment(input: InitiateDealPaymentInput): Promise<PaymentResult> {
    return {
      provider: 'STRIPE',
      externalId: `stripe_pi_${input.dealId}_${Date.now()}`,
      status: 'PENDING'
    };
  }
}

export function getPaymentGateway(provider: PaymentProviderType): PaymentGateway {
  return provider === 'STRIPE' ? new StripeGateway() : new PayVelaGateway();
}
