import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { Icon } from '@/components/ui/icon';
import { formatCurrency } from '@/config/app-config';
import { headerGradient, palette, radii, shadows, space } from '@/constants/tokens';
import { useCartRows } from '@/hooks/use-cart-rows';
import { gradient } from '@/lib/gradient';
import { makeStyles } from '@/theme/theme-provider';

/** The bottom nav's height (a 56 tab plus its padding), so swapping the two doesn't make the page jump. */
const HEIGHT = 68;

/**
 * Takes the bottom nav's place once the cart has something in it: how many items and
 * their total, opening the Cart tab. The chevron brings the tabs back until the cart changes.
 */
export function CartSummaryNav({ onShowTabs }: { onShowTabs: () => void }) {
  const styles = useStyles();
  const { cart, subtotal } = useCartRows();
  const count = `${cart.totalItems} ${cart.totalItems === 1 ? 'item' : 'items'}`;

  return (
    <View style={styles.row}>
      <Pressable
        onPress={onShowTabs}
        accessibilityRole="button"
        accessibilityLabel="Show the tabs"
        className="active:opacity-70"
        style={styles.back}>
        <Icon name="chevron-left" size={24} color="text" />
      </Pressable>
      <Pressable
        onPress={() => router.navigate('/cart')}
        accessibilityRole="button"
        accessibilityLabel={`View cart, ${count}, ${formatCurrency(subtotal)}`}
        className="active:opacity-90"
        style={[styles.bar, green]}>
        <View>
          <Icon name="shopping-cart" size={28} color="onBrand" />
          <View style={styles.badge}>
            <AppText variant="badge" color="onBrand">
              {cart.totalItems > 99 ? '99+' : cart.totalItems}
            </AppText>
          </View>
        </View>
        <View style={styles.copy}>
          <AppText variant="cardTitle" color="onBrand" numberOfLines={1}>
            {count} · {formatCurrency(subtotal)}
          </AppText>
          <View style={styles.action}>
            <AppText variant="caption" color="onBrand">
              View Cart
            </AppText>
            <Icon name="arrow-right" size={14} color="onBrand" />
          </View>
        </View>
      </Pressable>
    </View>
  );
}

/** The header's green, as on the active tab (`leaf` is the same in both themes). */
const green = [{ backgroundColor: palette.leaf }, gradient(headerGradient)];

const useStyles = makeStyles((palette) =>
  StyleSheet.create({
    row: { flexDirection: 'row', gap: space.sm },
    back: {
      width: 56,
      height: HEIGHT,
      borderRadius: radii.nav,
      backgroundColor: palette.surface,
      boxShadow: shadows.floating,
      alignItems: 'center',
      justifyContent: 'center',
    },
    bar: {
      flex: 1,
      minHeight: HEIGHT,
      flexDirection: 'row',
      alignItems: 'center',
      gap: space.lg,
      paddingHorizontal: space.xl,
      borderRadius: radii.nav,
      boxShadow: shadows.floating,
    },
    // As on the Cart tab: green with a ring of white, so it shows on the green bar.
    badge: {
      position: 'absolute',
      top: -8,
      right: -10,
      minWidth: 20,
      height: 20,
      paddingHorizontal: space.xs,
      borderRadius: radii.full,
      borderWidth: 2,
      borderColor: palette.surface,
      backgroundColor: palette.brand,
      alignItems: 'center',
      justifyContent: 'center',
    },
    copy: { flex: 1, minWidth: 0, gap: space.xxs },
    action: { flexDirection: 'row', alignItems: 'center', gap: space.xs },
  }),
);
