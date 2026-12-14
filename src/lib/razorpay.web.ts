import {
  CHECKOUT_THEME_COLOUR,
  PaymentCancelledError,
  type RazorpayCheckoutRequest,
  type RazorpayPaymentResult,
  type RazorpayPrefill,
} from './razorpay-shared';

export * from './razorpay-shared';

const SCRIPT_URL = 'https://checkout.razorpay.com/v1/checkout.js';

type RazorpayWindow = Window & {
  Razorpay?: new (options: Record<string, unknown>) => { open(): void; on(event: string, cb: (r: { error: { description: string } }) => void): void };
};

let loading: Promise<void> | null = null;

/** Razorpay's web checkout is a script from their own domain; load it once, on first use. */
function loadScript(): Promise<void> {
  if ((window as RazorpayWindow).Razorpay) return Promise.resolve();
  loading ??= new Promise<void>((resolve, reject) => {
    const script = document.createElement('script');
    script.src = SCRIPT_URL;
    script.onload = () => resolve();
    script.onerror = () => {
      loading = null;
      reject(new Error('Could not load the payment window. Check your connection.'));
    };
    document.head.appendChild(script);
  });
  return loading;
}

/** Opens Razorpay Checkout and resolves with its signed result, or rejects `PaymentCancelledError` if it is closed. */
export async function openRazorpay(request: RazorpayCheckoutRequest, prefill?: RazorpayPrefill): Promise<RazorpayPaymentResult> {
  await loadScript();
  const Razorpay = (window as RazorpayWindow).Razorpay;
  if (!Razorpay) throw new Error('The payment window is unavailable.');

  return new Promise((resolve, reject) => {
    const checkout = new Razorpay({
      key: request.keyId,
      order_id: request.orderId,
      amount: request.amount,
      currency: request.currency,
      name: 'Local Mart',
      description: 'Your order',
      prefill,
      theme: { color: CHECKOUT_THEME_COLOUR },
      handler: (result: RazorpayPaymentResult) => resolve(result),
      modal: { ondismiss: () => reject(new PaymentCancelledError()) },
    });
    checkout.on('payment.failed', (response) => reject(new Error(response.error.description || 'The payment failed.')));
    checkout.open();
  });
}
