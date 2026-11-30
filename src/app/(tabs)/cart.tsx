import { Image } from 'expo-image';
import { router } from 'expo-router';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';

import { QuantityControl } from '@/components/catalog/quantity-control';
import { ScreenScroll } from '@/components/catalog/screen-scroll';
import { AppText } from '@/components/ui/app-text';
import { radii, space } from '@/constants/tokens';
import { formatCurrency } from '@/config/app-config';
import { useCartRows } from '@/hooks/use-cart-rows';
import { useAppSelector } from '@/store/hooks';
import { selectIsAuthenticated } from '@/store/slices/auth-slice';
import { makeStyles, useTheme } from '@/theme/theme-provider';

export default function CartScreen() {
  const styles = useStyles();
  const { palette } = useTheme();
  const { cart, rows, subtotal, isLoading } = useCartRows();
  const isAuthenticated = useAppSelector(selectIsAuthenticated);

  const onCheckout = () => {
    // Auth and checkout screens arrive in later slices; routes are untyped until then.
    router.push((isAuthenticated ? '/checkout' : '/sign-in?redirect=/checkout') as never);
  };

  return (
    <ScreenScroll insetTop>
      <AppText variant="hero" accessibilityRole="header">
        Your cart
      </AppText>
      <AppText variant="body" color="textMuted">
        {cart.totalItems === 0 ? 'Nothing in here yet.' : `${cart.totalItems} ${cart.totalItems === 1 ? 'item' : 'items'}`}
      </AppText>

      {isLoading ? (
        <ActivityIndicator color={palette.brand} />
      ) : rows.length === 0 ? (
        <Pressable onPress={() => router.navigate('/')} accessibilityRole="button">
          <AppText variant="link" color="brand">
            Your cart is empty. Go shopping.
          </AppText>
        </Pressable>
      ) : (
        <>
          {rows.map(({ line, product, price, stock, name }) => (
            <View key={`${line.productId}::${line.variantId ?? ''}`} style={styles.row}>
              <Image source={product.image} contentFit="cover" style={styles.thumb} accessible={false} />
              <View style={styles.rowBody}>
                <AppText variant="cardTitle" numberOfLines={2}>
                  {name}
                </AppText>
                <AppText variant="body">{formatCurrency(price)}</AppText>
              </View>
              <QuantityControl
                quantity={line.quantity}
                max={stock}
                label={name}
                onIncrement={() => cart.increment(line.productId, stock, line.variantId)}
                onDecrement={() => cart.decrement(line.productId, line.variantId)}
              />
            </View>
          ))}
          <View style={styles.summary}>
            <AppText variant="cardTitle">Subtotal: {formatCurrency(subtotal)}</AppText>
            <Pressable onPress={onCheckout} accessibilityRole="button" style={styles.checkout}>
              <AppText variant="button" color="onBrand">
                Checkout
              </AppText>
            </Pressable>
          </View>
        </>
      )}
    </ScreenScroll>
  );
}

const useStyles = makeStyles((palette) => StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md, backgroundColor: palette.surface, borderRadius: radii.card, borderWidth: 1, borderColor: palette.border, padding: space.md },
  thumb: { width: 56, height: 56, borderRadius: radii.search, backgroundColor: palette.brandTint },
  rowBody: { flex: 1, gap: space.xxs },
  summary: { gap: space.md, marginTop: space.sm },
  checkout: { minHeight: 52, borderRadius: radii.search, backgroundColor: palette.brand, alignItems: 'center', justifyContent: 'center' },
}));
