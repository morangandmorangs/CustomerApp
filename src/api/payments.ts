import { apiRequest, type Envelope } from './client';
import type { OrderDto } from './customer';
import type { RazorpayCheckoutRequest, RazorpayPaymentResult } from '@/lib/razorpay-shared';

export type CheckoutDto = {
  payment: {
    id: string;
    status: 'created' | 'paid' | 'cancelled' | 'expired' | 'refund_due';
    /** Rupees. */
    amount: number;
    /** Present while the checkout can still be paid. */
    razorpay?: RazorpayCheckoutRequest;
  };
  orders: OrderDto[];
};

type CartLine = { productId: string; variantId?: string; quantity: number };

/** A key per attempt, so a retried tap returns the checkout it already made instead of holding the stock twice. */
const newIdempotencyKey = () => `checkout-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;

/**
 * The app keeps its cart on the device, but the server prices and holds stock from its own cart, so the
 * device's lines are copied there first (with the address, so an item several shops stock goes to the
 * favourite shop, else the nearest to that door). Then the server opens a payment (a Razorpay order for the total).
 */
export async function startCheckout(lines: CartLine[], addressId: string): Promise<CheckoutDto> {
  // One call replaces the server cart, all or nothing: a bad line or a dropped connection can't leave a partial cart.
  await apiRequest('/cart', {
    method: 'PUT',
    body: { items: lines.map((l) => ({ productId: l.productId, variantId: l.variantId, quantity: l.quantity, addressId })) },
  });
  const res = await apiRequest<Envelope<CheckoutDto>>('/cart/checkout', {
    method: 'POST',
    body: { addressId },
    headers: { 'Idempotency-Key': newIdempotencyKey() },
  });
  return res.data;
}

/** Confirms a payment with Razorpay's signed callback; the server checks the signature. */
export async function verifyPayment(paymentId: string, result: RazorpayPaymentResult): Promise<CheckoutDto> {
  return (await apiRequest<Envelope<CheckoutDto>>(`/payments/${paymentId}/verify`, { method: 'POST', body: result })).data;
}

/** Backs out of an unpaid checkout; the server returns its held stock. */
export async function cancelPayment(paymentId: string): Promise<void> {
  await apiRequest(`/payments/${paymentId}/cancel`, { method: 'POST' });
}
