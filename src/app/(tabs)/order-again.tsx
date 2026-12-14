import { Link } from 'expo-router';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { ScreenScroll } from '@/components/catalog/screen-scroll';
import { AppText } from '@/components/ui/app-text';
import { PrimaryButton } from '@/components/ui/primary-button';
import { formatCurrency } from '@/config/app-config';
import { radii, space } from '@/constants/tokens';
import { useCartDraft } from '@/hooks/use-cart-draft';
import { useMyOrders, type OrderDto, type OrderStatus } from '@/api/customer';
import { useAppSelector } from '@/store/hooks';
import { useProducts } from '@/api/products';
import { selectIsAuthenticated } from '@/store/slices/auth-slice';
import { makeStyles, useTheme } from '@/theme/theme-provider';

/** Status is always spelled out, never colour alone. `tone` only decides how the pill is drawn. */
const STATUS: Record<OrderStatus, { label: string; detail: string; tone: 'active' | 'done' | 'problem' }> = {
  awaiting_payment: { label: 'Payment pending', detail: 'Finish paying to send this order to the shop', tone: 'active' },
  placed: { label: 'Placed', detail: 'Waiting for the shop to accept', tone: 'active' },
  accepted: { label: 'Accepted', detail: 'The shop is getting it ready', tone: 'active' },
  packing: { label: 'Packing', detail: 'The shop is packing your order', tone: 'active' },
  ready: { label: 'Ready', detail: 'Packed. Waiting for a delivery partner', tone: 'active' },
  out_for_delivery: { label: 'On the way', detail: 'Your delivery partner is bringing it', tone: 'active' },
  delivered: { label: 'Delivered', detail: 'Delivered to your door', tone: 'done' },
  rejected: { label: 'Not accepted', detail: 'The shop could not take this order', tone: 'problem' },
  cancelled: { label: 'Cancelled', detail: 'Payment was not completed', tone: 'problem' },
};

/** Orders still moving towards the door; everything else is history. */
const IN_PROGRESS: OrderStatus[] = ['awaiting_payment', 'placed', 'accepted', 'packing', 'ready', 'out_for_delivery'];

/** New orders move through the shop and driver quickly, so keep this list fresh while it is on screen. */
const POLL_MS = 20_000;

const placedAt = (iso: string) =>
  new Date(iso).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });

function StatusPill({ status }: { status: OrderStatus }) {
  const styles = useStyles();
  const { label, tone } = STATUS[status];
  return (
    <View style={[styles.pill, tone === 'active' && styles.pillActive, tone === 'problem' && styles.pillProblem]}>
      <AppText variant="pill" color={tone === 'active' ? 'brand' : tone === 'problem' ? 'badge' : 'textMuted'}>
        {label}
      </AppText>
    </View>
  );
}

function OrderCard({ order }: { order: OrderDto }) {
  const styles = useStyles();
  const cart = useCartDraft();
  const { data: products } = useProducts();
  const { detail } = STATUS[order.status];
  const itemCount = order.items.reduce((sum, i) => sum + i.quantity, 0);

  /** Puts the order's items back in the cart, capped at what is in stock now. */
  function orderAgain() {
    for (const item of order.items) {
      const product = products?.find((p) => p.id === item.productId);
      if (!product) continue;
      const variant = item.variantId ? product.variants?.find((v) => v.id === item.variantId) : undefined;
      const stock = variant ? variant.stockCount : (product.stockCount ?? 0);
      for (let i = 0; i < item.quantity; i++) cart.increment(item.productId, stock, item.variantId);
    }
  }

  return (
    <View style={styles.card}>
      <View style={styles.head}>
        <View style={styles.headText}>
          <AppText variant="cardTitle">Order #{order.number}</AppText>
          <AppText variant="caption" color="textMuted">
            {placedAt(order.createdAt)}
            {order.merchant ? ` · ${order.merchant.name}` : ''}
          </AppText>
        </View>
        <StatusPill status={order.status} />
      </View>

      <AppText variant="body" color={STATUS[order.status].tone === 'problem' ? 'badge' : 'text'}>
        {detail}
      </AppText>

      <View style={styles.items}>
        {order.items.map((i, idx) => (
          <AppText key={`${i.productId}-${i.variantId ?? ''}-${idx}`} variant="body" color="textMuted">
            {i.quantity} × {i.name}
          </AppText>
        ))}
      </View>

      <View style={styles.foot}>
        <AppText variant="caption" color="textMuted">
          {itemCount} {itemCount === 1 ? 'item' : 'items'}
        </AppText>
        <AppText variant="cardTitle">{formatCurrency(order.total)}</AppText>
      </View>

      {order.status === 'delivered' || order.status === 'rejected' || order.status === 'cancelled' ? (
        <PrimaryButton label="Order again" variant="outline" onPress={orderAgain} />
      ) : null}
    </View>
  );
}

export default function OrderAgainScreen() {
  const { palette } = useTheme();
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const { data: orders, isLoading, isError, refetch } = useMyOrders({
    enabled: isAuthenticated,
    refetchInterval: POLL_MS,
  });

  // Newest first within each group (the server already sorts them so).
  const inProgress = orders?.filter((o) => IN_PROGRESS.includes(o.status)) ?? [];
  const past = orders?.filter((o) => !IN_PROGRESS.includes(o.status)) ?? [];

  return (
    <ScreenScroll insetTop>
      <AppText variant="hero" accessibilityRole="header">
        Your orders
      </AppText>

      {!isAuthenticated ? (
        <Link href="/sign-in?redirect=/order-again" asChild>
          <AppText variant="link" color="brand" accessibilityRole="link">
            Sign in to see your orders.
          </AppText>
        </Link>
      ) : isLoading ? (
        <ActivityIndicator color={palette.brand} />
      ) : isError || !orders ? (
        <AppText variant="body" color="textMuted" onPress={() => void refetch()} accessibilityRole="button">
          Couldn&apos;t load your orders. Tap to try again.
        </AppText>
      ) : orders.length === 0 ? (
        <AppText variant="body" color="textMuted">
          No orders yet. They show up here once you place one.
        </AppText>
      ) : (
        <>
          {inProgress.length > 0 ? (
            <>
              <AppText variant="h2">In progress</AppText>
              {inProgress.map((o) => (
                <OrderCard key={o.id} order={o} />
              ))}
            </>
          ) : null}
          {past.length > 0 ? (
            <>
              <AppText variant="h2">Past orders</AppText>
              {past.map((o) => (
                <OrderCard key={o.id} order={o} />
              ))}
            </>
          ) : null}
        </>
      )}
    </ScreenScroll>
  );
}

const useStyles = makeStyles((palette) => StyleSheet.create({
  card: {
    backgroundColor: palette.surface,
    borderRadius: radii.card,
    borderWidth: 1,
    borderColor: palette.border,
    padding: space.lg,
    gap: space.xs,
  },
  head: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: space.sm },
  headText: { flex: 1, gap: 2 },
  pill: {
    paddingHorizontal: space.sm,
    paddingVertical: space.xxs,
    borderRadius: radii.full,
    borderWidth: 1,
    borderColor: palette.border,
  },
  pillActive: { backgroundColor: palette.brandTint, borderColor: palette.brandTint },
  pillProblem: { borderColor: palette.badge },
  items: { gap: 2, paddingVertical: space.xs },
  foot: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: space.xs,
    borderTopWidth: 1,
    borderTopColor: palette.border,
  },
}));
