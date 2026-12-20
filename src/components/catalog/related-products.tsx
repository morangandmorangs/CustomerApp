import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { useProducts, type ProductDto } from '@/api/products';
import { QuantityControl } from '@/components/catalog/quantity-control';
import { AppText } from '@/components/ui/app-text';
import { formatCurrency } from '@/config/app-config';
import { radii, space } from '@/constants/tokens';
import { COMMODITIES } from '@/data/catalog/commodities';
import { useCartDraft } from '@/hooks/use-cart-draft';
import { canAddToCart } from '@/lib/cart';
import { makeStyles } from '@/theme/theme-provider';

const CARD_WIDTH = 112;
const MAX_ITEMS = 8;

const isCommodity = (id: string) => COMMODITIES.some((c) => c.productId === id);

/**
 * "You may also like" under a product: for a commodity the other commodities, else the rest of its shelf.
 * Only what can go straight into the cart. Nothing is shown when there is nothing else.
 */
export function RelatedProducts({ product }: { product: ProductDto }) {
  const styles = useStyles();
  const { data } = useProducts();
  const commodity = isCommodity(product.id);
  const related = (data ?? [])
    .filter(
      (p) =>
        p.id !== product.id &&
        (commodity ? isCommodity(p.id) : p.subCategory === product.subCategory) &&
        canAddToCart({ productId: p.id, name: p.name, requiresPrescription: p.requiresPrescription }),
    )
    .slice(0, MAX_ITEMS);

  if (related.length === 0) return null;

  return (
    <View style={styles.section}>
      <AppText variant="cardTitle" accessibilityRole="header">
        You may also like
      </AppText>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.bleed} contentContainerStyle={styles.track}>
        {related.map((p) => (
          <RelatedCard key={p.id} product={p} />
        ))}
      </ScrollView>
    </View>
  );
}

function RelatedCard({ product }: { product: ProductDto }) {
  const styles = useStyles();
  const cart = useCartDraft();
  const variants = product.variants ?? [];
  // The size the home screen sells for a commodity, else the first with stock.
  const preferred = COMMODITIES.find((c) => c.productId === product.id)?.variantId;
  const variant =
    variants.find((v) => v.id === preferred && v.stockCount > 0) ?? variants.find((v) => v.stockCount > 0) ?? variants[0];
  const price = variant?.price ?? product.price ?? 0;
  const stock = variant?.stockCount ?? product.stockCount ?? 0;
  const unit = variant?.label ?? product.pack;
  const label = unit ? `${product.name}, ${unit}` : product.name;

  return (
    <View style={styles.card}>
      <Pressable
        onPress={() => router.push({ pathname: '/product/[id]', params: { id: product.id } })}
        accessibilityRole="button"
        accessibilityLabel={product.name}
        className="active:opacity-80">
        <Image source={product.image} contentFit="cover" style={styles.image} accessible={false} />
        <View style={styles.text}>
          <AppText variant="deliveryTitle" numberOfLines={1}>
            {product.name}
          </AppText>
          <AppText variant="caption" color="textMuted" numberOfLines={1}>
            {formatCurrency(price)}
            {unit ? ` / ${unit}` : ''}
          </AppText>
        </View>
      </Pressable>
      <QuantityControl
        quantity={cart.quantityOf(product.id, variant?.id)}
        max={stock}
        label={label}
        onIncrement={() => cart.increment(product.id, stock, variant?.id)}
        onDecrement={() => cart.decrement(product.id, variant?.id)}
      />
    </View>
  );
}

const useStyles = makeStyles((palette) =>
  StyleSheet.create({
    section: { gap: space.sm },
    bleed: { marginHorizontal: -space.gutter },
    track: { paddingHorizontal: space.gutter, gap: space.sm },
    card: {
      width: CARD_WIDTH,
      gap: space.sm,
      padding: space.sm,
      borderRadius: radii.tile,
      borderWidth: 1,
      borderColor: palette.border,
      backgroundColor: palette.surface,
    },
    image: { width: '100%', aspectRatio: 1.2, borderRadius: radii.search, backgroundColor: palette.brandTint },
    text: { gap: space.xxs, marginTop: space.sm },
  }),
);
