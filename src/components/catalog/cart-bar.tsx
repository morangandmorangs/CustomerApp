import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/ui/app-text';
import { Icon } from '@/components/ui/icon';
import { formatCurrency } from '@/config/app-config';
import { radii, shadows, space } from '@/constants/tokens';
import { useCartRows } from '@/hooks/use-cart-rows';
import { makeStyles } from '@/theme/theme-provider';

const BAR_HEIGHT = 64;
const THUMB = 36;
/** Photos of the first few lines; the count says how many in all. */
const MAX_THUMBS = 3;

/**
 * Room a screen leaves at the bottom of its scroll content for `CartBar`, so the
 * bar never covers the last item: nothing while the cart is empty.
 */
export function useCartBarSpace() {
  const insets = useSafeAreaInsets();
  const { cart } = useCartRows();
  return cart.totalItems > 0 ? BAR_HEIGHT + Math.max(insets.bottom, space.md) + space.lg : 0;
}

/**
 * A green bar floating at the bottom of a screen outside the tabs (a category's
 * aisle), once the cart has something in it: photos of what's in it, how many
 * items and the subtotal, and "View cart", which opens the Cart tab.
 */
export function CartBar() {
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  const { cart, rows, subtotal } = useCartRows();

  if (cart.totalItems === 0) return null;

  const count = `${cart.totalItems} ${cart.totalItems === 1 ? 'item' : 'items'}`;
  return (
    <View pointerEvents="box-none" style={[styles.wrap, { bottom: Math.max(insets.bottom, space.md) }]}>
      <Pressable
        onPress={() => router.navigate('/cart')}
        accessibilityRole="button"
        accessibilityLabel={`View cart, ${count}, ${formatCurrency(subtotal)}`}
        className="active:opacity-90"
        style={styles.bar}>
        <View style={styles.thumbs}>
          {rows.length > 0 ? (
            rows.slice(0, MAX_THUMBS).map(({ line, product }, i) => (
              <Image
                key={`${line.productId}::${line.variantId ?? ''}`}
                source={product.image}
                contentFit="cover"
                style={[styles.thumb, i > 0 && styles.thumbOverlap]}
                accessible={false}
              />
            ))
          ) : (
            <View style={styles.thumb}>
              <Icon name="shopping-cart" size={18} color="brand" />
            </View>
          )}
        </View>
        <View style={styles.copy}>
          <AppText variant="button" color="onBrand" numberOfLines={1}>
            {count}
          </AppText>
          {rows.length > 0 ? (
            <AppText variant="caption" color="onBrandMuted" numberOfLines={1}>
              {formatCurrency(subtotal)}
            </AppText>
          ) : null}
        </View>
        <View style={styles.action}>
          <AppText variant="button" color="onBrand">
            View cart
          </AppText>
          <Icon name="arrow-right" size={18} color="onBrand" />
        </View>
      </Pressable>
    </View>
  );
}

const useStyles = makeStyles((palette) =>
  StyleSheet.create({
    wrap: { position: 'absolute', left: space.gutter, right: space.gutter },
    bar: {
      minHeight: BAR_HEIGHT,
      flexDirection: 'row',
      alignItems: 'center',
      gap: space.md,
      paddingLeft: space.md,
      paddingRight: space.lg,
      borderRadius: radii.card,
      backgroundColor: palette.brand,
      boxShadow: shadows.floating,
    },
    thumbs: { flexDirection: 'row' },
    thumb: {
      width: THUMB,
      height: THUMB,
      borderRadius: radii.full,
      borderWidth: 2,
      borderColor: palette.brand,
      backgroundColor: palette.surface,
      alignItems: 'center',
      justifyContent: 'center',
    },
    thumbOverlap: { marginLeft: -space.md },
    copy: { flex: 1, minWidth: 0 },
    action: { flexDirection: 'row', alignItems: 'center', gap: space.xs },
  }),
);
