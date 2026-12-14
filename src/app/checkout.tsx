import { Link, Redirect, router, Stack } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet } from 'react-native';

import { ScreenScroll } from '@/components/catalog/screen-scroll';
import { AppText } from '@/components/ui/app-text';
import { PrimaryButton } from '@/components/ui/primary-button';
import { formatCurrency } from '@/config/app-config';
import { radii, space } from '@/constants/tokens';
import { useCartDraft } from '@/hooks/use-cart-draft';
import { useQueryClient } from '@tanstack/react-query';

import { customerKeys } from '@/api/customer';
import { useSelectedAddress } from '@/hooks/use-selected-address';
import { errorMessage } from '@/api/errors';
import { cancelPayment, startCheckout, verifyPayment } from '@/api/payments';
import { productKeys, useProducts } from '@/api/products';
import { isTestKey, openRazorpay, PaymentCancelledError, TEST_PAYMENT_HINT } from '@/lib/razorpay';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { selectCurrentCustomer, selectIsAuthenticated } from '@/store/slices/auth-slice';
import { clearCart } from '@/store/slices/cart-slice';
import { makeStyles, useTheme } from '@/theme/theme-provider';

function Choice({ selected, onPress, title, subtitle }: { selected: boolean; onPress: () => void; title: string; subtitle?: string }) {
  const styles = useStyles();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      style={[styles.choice, selected && styles.choiceSelected]}>
      <AppText variant="cardTitle" color={selected ? 'brand' : 'text'}>
        {title}
      </AppText>
      {subtitle ? (
        <AppText variant="caption" color="textMuted">
          {subtitle}
        </AppText>
      ) : null}
    </Pressable>
  );
}

export default function CheckoutScreen() {
  const { palette } = useTheme();
  const dispatch = useAppDispatch();
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const cart = useCartDraft();
  const { data: products } = useProducts();
  // The same choice as the home header and the address book.
  const { addresses, selected, select, isLoading: loadingAddresses } = useSelectedAddress();
  const queryClient = useQueryClient();
  const customer = useAppSelector(selectCurrentCustomer);
  const [placing, setPlacing] = useState(false);
  // Known once a checkout has opened; the dev hint shows before that so a tester isn't left guessing.
  const [testMode, setTestMode] = useState(__DEV__);

  const [error, setError] = useState<string | null>(null);

  if (!isAuthenticated) return <Redirect href={'/sign-in?redirect=/checkout' as never} />;

  const lines = Object.values(cart.lines);
  // The server prices the order; this total is only what the shopper sees before placing it.
  const subtotal = lines.reduce((sum, line) => {
    const product = products?.find((p) => p.id === line.productId);
    const price = line.variantId ? product?.variants?.find((v) => v.id === line.variantId)?.price : product?.price;
    return sum + (price ?? 0) * line.quantity;
  }, 0);

  const chosen = selected?.id ?? null;

  async function place() {
    if (!chosen) return;
    setError(null);
    setPlacing(true);
    let paymentId: string | null = null;
    try {
      // The server holds the stock and opens a Razorpay order for the total.
      const started = await startCheckout(lines, chosen);
      paymentId = started.payment.id;
      const razorpay = started.payment.razorpay;
      if (!razorpay) throw new Error('This checkout can no longer be paid. Try again.');
      setTestMode(isTestKey(razorpay.keyId));

      const result = await openRazorpay(razorpay, { name: customer?.name, contact: customer?.phoneNumber });
      // The server checks Razorpay's signature; only then is the payment, and so the order, confirmed.
      await verifyPayment(started.payment.id, result);
      paymentId = null;
      dispatch(clearCart());
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: customerKeys.orders }),
        queryClient.invalidateQueries({ queryKey: productKeys.all }),
      ]);
      router.replace('/order-again');
    } catch (e) {
      // Closing the sheet releases the held stock; a failed attempt can be retried from the cart.
      if (paymentId) await cancelPayment(paymentId).catch(() => undefined);
      if (!(e instanceof PaymentCancelledError)) setError(e instanceof Error && !('status' in e) ? e.message : errorMessage(e, 'Could not place the order.'));
    } finally {
      setPlacing(false);
    }
  }

  return (
    <ScreenScroll>
      <Stack.Screen options={{ title: 'Checkout' }} />
      <AppText variant="hero" accessibilityRole="header">
        Checkout
      </AppText>

      {lines.length === 0 ? (
        <AppText variant="body" color="textMuted">
          Your cart is empty.
        </AppText>
      ) : (
        <>
          <AppText variant="h2">Deliver to</AppText>
          {loadingAddresses ? (
            <ActivityIndicator color={palette.brand} />
          ) : addresses && addresses.length > 0 ? (
            addresses.map((a) => (
              <Choice
                key={a.id}
                selected={a.id === chosen}
                onPress={() => select(a.id)}
                title={a.label}
                subtitle={`${a.line1}, ${a.city} ${a.pincode}`}
              />
            ))
          ) : (
            <Link href="/address" asChild>
              <AppText variant="link" color="brand" accessibilityRole="link">
                Add a delivery address to continue.
              </AppText>
            </Link>
          )}
          {addresses?.find((a) => a.id === chosen && !a.location) ? (
            <Link href="/address" asChild>
              <AppText variant="link" color="brand" accessibilityRole="link">
                Pin this address on the map so the delivery partner finds your door.
              </AppText>
            </Link>
          ) : null}

          <AppText variant="h2">Pay with</AppText>
          <Choice selected onPress={() => undefined} title="Razorpay" subtitle="UPI, cards, netbanking and wallets" />
          {testMode ? (
            <AppText variant="caption" color="textMuted">
              {TEST_PAYMENT_HINT}
            </AppText>
          ) : null}

          <AppText variant="cardTitle">
            {cart.totalItems} {cart.totalItems === 1 ? 'item' : 'items'} · {formatCurrency(subtotal)}
          </AppText>
          {error ? (
            <AppText variant="caption" color="badge" accessibilityRole="alert">
              {error}
            </AppText>
          ) : null}
          <PrimaryButton label="Pay and place order" onPress={place} loading={placing} disabled={!chosen} />
        </>
      )}
    </ScreenScroll>
  );
}

const useStyles = makeStyles((palette) => StyleSheet.create({
  choice: {
    backgroundColor: palette.surface,
    borderRadius: radii.card,
    borderWidth: 1,
    borderColor: palette.border,
    padding: space.lg,
    gap: space.xxs,
  },
  choiceSelected: { borderColor: palette.brand, backgroundColor: palette.brandTint },
}));
