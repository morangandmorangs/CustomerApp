import { Image } from 'expo-image';
import { router } from 'expo-router';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { QuantityControl } from '@/components/catalog/quantity-control';
import { ScreenScroll } from '@/components/catalog/screen-scroll';
import { AppText } from '@/components/ui/app-text';
import { Icon } from '@/components/ui/icon';
import { radii, shadows, sizes, space } from '@/constants/tokens';
import { formatCurrency } from '@/config/app-config';
import { useCartRows } from '@/hooks/use-cart-rows';
import { useAppSelector } from '@/store/hooks';
import { selectIsAuthenticated } from '@/store/slices/auth-slice';
import { makeStyles, useTheme } from '@/theme/theme-provider';

/** The Place Order button's height; the list keeps this much room below it. */
const FOOTER_HEIGHT = 56;

export default function CartScreen() {
  const styles = useStyles();
  const { palette } = useTheme();
  const insets = useSafeAreaInsets();
  const { cart, rows, subtotal, isLoading } = useCartRows();
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const filled = rows.length > 0;
  const footerBottom = Math.max(insets.bottom, space.md);

  const onPlaceOrder = () => {
    router.push(isAuthenticated ? '/checkout' : { pathname: '/sign-in', params: { redirect: '/checkout' } });
  };
  const goBack = () => (router.canGoBack() ? router.back() : router.navigate('/'));

  return (
    <View style={styles.fill}>
      <ScreenScroll insetTop bottomSpace={filled ? FOOTER_HEIGHT + footerBottom + space.xl : 0}>
        <View style={styles.header}>
          <Pressable
            onPress={goBack}
            accessibilityRole="button"
            accessibilityLabel="Back"
            hitSlop={8}
            className="active:opacity-60"
            style={styles.back}>
            <Icon name="chevron-left" size={26} color="text" />
          </Pressable>
          <AppText variant="hero" accessibilityRole="header">
            Your Cart
          </AppText>
        </View>

        {isLoading ? (
          <ActivityIndicator color={palette.brand} />
        ) : !filled ? (
          <>
            <AppText variant="body" color="textMuted">
              Nothing in here yet.
            </AppText>
            <Pressable onPress={() => router.navigate('/')} accessibilityRole="button">
              <AppText variant="link" color="brand">
                Your cart is empty. Go shopping.
              </AppText>
            </Pressable>
          </>
        ) : (
          <>
            <View style={styles.card}>
              {rows.map(({ line, product, price, stock, name, unit }, i) => (
                <View
                  key={`${line.productId}::${line.variantId ?? ''}`}
                  style={[styles.row, i > 0 && styles.divided]}>
                  <Image source={product.image} contentFit="cover" style={styles.thumb} accessible={false} />
                  <View style={styles.rowBody}>
                    <AppText variant="cardTitle" numberOfLines={2}>
                      {product.name}
                    </AppText>
                    {unit ? (
                      <AppText variant="caption" color="textMuted">
                        {unit}
                      </AppText>
                    ) : null}
                  </View>
                  <View style={styles.rowEnd}>
                    <AppText variant="cardTitle">{formatCurrency(price * line.quantity)}</AppText>
                    <View style={styles.controls}>
                      <QuantityControl
                        quantity={line.quantity}
                        max={stock}
                        label={name}
                        onIncrement={() => cart.increment(line.productId, stock, line.variantId)}
                        onDecrement={() => cart.decrement(line.productId, line.variantId)}
                      />
                      <Pressable
                        onPress={() => cart.remove(line.productId, line.variantId)}
                        accessibilityRole="button"
                        accessibilityLabel={`Remove ${name} from the cart`}
                        className="active:opacity-60"
                        style={styles.remove}>
                        <Icon name="trash-2" size={20} color="textMuted" />
                      </Pressable>
                    </View>
                  </View>
                </View>
              ))}
            </View>

            <View style={styles.card}>
              <View style={styles.sumRow}>
                <AppText variant="body" color="textMuted">
                  Item total
                </AppText>
                <AppText variant="body">{formatCurrency(subtotal)}</AppText>
              </View>
              <View style={styles.sumRow}>
                <AppText variant="body" color="textMuted">
                  Delivery
                </AppText>
                <AppText variant="body" color="positive">
                  Free
                </AppText>
              </View>
              <View style={[styles.sumRow, styles.divided]}>
                <AppText variant="cardTitle">Total</AppText>
                <AppText variant="cardTitle">{formatCurrency(subtotal)}</AppText>
              </View>
            </View>
          </>
        )}
      </ScreenScroll>

      {filled ? (
        <View pointerEvents="box-none" style={[styles.footer, { bottom: footerBottom }]}>
          <Pressable
            onPress={onPlaceOrder}
            accessibilityRole="button"
            accessibilityLabel={`Place order, ${formatCurrency(subtotal)}`}
            className="active:opacity-90"
            style={styles.placeOrder}>
            <AppText variant="button" color="onBrand">
              Place Order
            </AppText>
            <Icon name="arrow-right" size={20} color="onBrand" />
          </Pressable>
        </View>
      ) : null}
    </View>
  );
}

const useStyles = makeStyles((palette) =>
  StyleSheet.create({
    fill: { flex: 1, backgroundColor: palette.bg },
    header: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
    back: { width: sizes.touch, height: sizes.touch, alignItems: 'center', justifyContent: 'center', marginLeft: -space.sm },
    card: {
      backgroundColor: palette.surface,
      borderRadius: radii.card,
      borderWidth: 1,
      borderColor: palette.border,
      paddingHorizontal: space.md,
      paddingVertical: space.xs,
    },
    row: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingVertical: space.md },
    divided: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: palette.divider },
    thumb: { width: 56, height: 56, borderRadius: radii.search, backgroundColor: palette.brandTint },
    rowBody: { flex: 1, minWidth: 0, gap: space.xxs },
    rowEnd: { alignItems: 'flex-end', gap: space.sm },
    controls: { flexDirection: 'row', alignItems: 'center', gap: space.xs },
    remove: { width: sizes.touch, height: sizes.touch, alignItems: 'center', justifyContent: 'center' },
    sumRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: space.sm },
    footer: { position: 'absolute', left: space.gutter, right: space.gutter },
    placeOrder: {
      minHeight: FOOTER_HEIGHT,
      borderRadius: radii.card,
      backgroundColor: palette.brand,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: space.sm,
      boxShadow: shadows.floating,
    },
  }),
);
