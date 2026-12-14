import {
  CHECKOUT_THEME_COLOUR,
  PaymentCancelledError,
  type RazorpayCheckoutRequest,
  type RazorpayPaymentResult,
  type RazorpayPrefill,
} from './razorpay-shared';

export * from './razorpay-shared';

type NativeCheckout = { open(options: Record<string, unknown>): Promise<RazorpayPaymentResult> };

/** Razorpay's code for a sheet the shopper closed (react-native-razorpay's `PAYMENT_CANCELLED`). */
const CANCELLED_CODE = 0;

/**
 * Opens Razorpay's native sheet. `react-native-razorpay` is native code, so it needs a development build
 * (not Expo Go); it is required here, not imported, so a missing module is a message, not a crash at launch.
 */
export async function openRazorpay(request: RazorpayCheckoutRequest, prefill?: RazorpayPrefill): Promise<RazorpayPaymentResult> {
  let checkout: NativeCheckout | undefined;
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    checkout = (require('react-native-razorpay') as { default?: NativeCheckout }).default;
  } catch {
    checkout = undefined;
  }
  if (!checkout) throw new Error('Online payment needs the full Local Mart app, not Expo Go. Install a development build.');

  try {
    return await checkout.open({
      key: request.keyId,
      order_id: request.orderId,
      amount: request.amount,
      currency: request.currency,
      name: 'Local Mart',
      description: 'Your order',
      prefill,
      theme: { color: CHECKOUT_THEME_COLOUR },
    });
  } catch (e) {
    const failure = e as { code?: number; description?: string };
    if (failure.code === CANCELLED_CODE) throw new PaymentCancelledError();
    throw new Error(failure.description || 'The payment failed.');
  }
}
