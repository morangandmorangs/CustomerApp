import { router, Stack, useLocalSearchParams } from 'expo-router';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';

import { ProductDetail } from '@/components/catalog/product-detail';
import { RelatedProducts } from '@/components/catalog/related-products';
import { ScreenScroll } from '@/components/catalog/screen-scroll';
import { AppText } from '@/components/ui/app-text';
import { Icon } from '@/components/ui/icon';
import { radii, sizes, space } from '@/constants/tokens';

import { useProducts } from '@/api/products';
import { useAppSelector } from '@/store/hooks';
import { selectTotalItems } from '@/store/slices/cart-slice';
import { makeStyles, useTheme } from '@/theme/theme-provider';

export default function ProductScreen() {
  const { palette } = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data, isLoading } = useProducts({ includeSoldOut: 'true' });
  const product = data?.find((p) => p.id === id);

  return (
    <ScreenScroll>
      <Stack.Screen options={{ title: product?.name ?? 'Product', headerRight: () => <HeaderCartButton /> }} />
      {isLoading ? (
        <ActivityIndicator color={palette.brand} />
      ) : product ? (
        <>
          <ProductDetail key={product.id} product={product} />
          <RelatedProducts product={product} />
        </>
      ) : (
        <AppText variant="body" color="textMuted">
          We couldn&apos;t find that item.
        </AppText>
      )}
    </ScreenScroll>
  );
}

/** The cart in the header, with how many items are in it; opens the Cart tab. */
function HeaderCartButton() {
  const styles = useStyles();
  const count = useAppSelector(selectTotalItems);
  return (
    <Pressable
      onPress={() => router.navigate('/cart')}
      accessibilityRole="button"
      accessibilityLabel={count > 0 ? `Cart, ${count} items` : 'Cart'}
      className="active:opacity-60"
      style={styles.cart}>
      <Icon name="shopping-cart" size={24} color="text" />
      {count > 0 ? (
        <View style={styles.badge}>
          <AppText variant="badge" color="onBrand">
            {count > 99 ? '99+' : count}
          </AppText>
        </View>
      ) : null}
    </Pressable>
  );
}

const useStyles = makeStyles((palette) =>
  StyleSheet.create({
    cart: { width: sizes.touch, height: sizes.touch, alignItems: 'center', justifyContent: 'center' },
    badge: {
      position: 'absolute',
      top: space.xxs,
      right: 0,
      minWidth: 18,
      height: 18,
      paddingHorizontal: space.xs,
      borderRadius: radii.full,
      backgroundColor: palette.brand,
      alignItems: 'center',
      justifyContent: 'center',
    },
  }),
);
