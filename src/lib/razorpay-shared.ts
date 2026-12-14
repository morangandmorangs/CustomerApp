/** What the backend hands the client to open Razorpay Checkout with (`payment.razorpay` of POST /cart/checkout). */
export type RazorpayCheckoutRequest = {
  keyId: string;
  orderId: string;
  /** Paise. */
  amount: number;
  currency: string;
};

/** Razorpay's success callback, sent as is to POST /payments/:id/verify. */
export type RazorpayPaymentResult = {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
};

/** The shopper closed the Razorpay sheet without paying. Not an error to show. */
export class PaymentCancelledError extends Error {
  constructor() {
    super('Payment cancelled.');
    this.name = 'PaymentCancelledError';
  }
}

export type RazorpayPrefill = { name?: string; contact?: string; email?: string };

/** Razorpay's test keys start `rzp_test_`: no real money moves. */
export const isTestKey = (keyId: string) => keyId.startsWith('rzp_test_');

/** Test details shown on the checkout screen while a test key is in use. Razorpay's Indian test cards: an account without international payments refuses the 4111 test Visa. */
export const TEST_PAYMENT_HINT = 'Test mode: pay with card 4100 2800 0000 1007 (Visa), any future expiry and any CVV, then choose Success on the bank page.';

export const CHECKOUT_THEME_COLOUR = '#1F4E22';
