import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import type { ProductDto } from '@/api/products';
import { QuantityControl } from '@/components/catalog/quantity-control';
import { StockLine } from '@/components/catalog/stock-line';
import { AppText } from '@/components/ui/app-text';
import { Icon, type IconName } from '@/components/ui/icon';
import { formatCurrency } from '@/config/app-config';
import { radii, space } from '@/constants/tokens';
import { COMMODITIES } from '@/data/catalog/commodities';
import { useCartDraft } from '@/hooks/use-cart-draft';
import { resolveCartAction } from '@/lib/cart';
import { makeStyles } from '@/theme/theme-provider';

/** What the commodities' pages promise under the price. Only what holds for every one of them. */
const COMMODITY_HIGHLIGHTS: { icon: IconName; label: string }[] = [
  { icon: 'sprout', label: 'Farm fresh' },
  { icon: 'store', label: 'From nearby shops' },
  { icon: 'truck', label: 'Same day delivery' },
];

/**
 * A product's page: the photo, where it's from, its sizes, the price and stock of the size picked with
 * the cart stepper, and for a commodity its highlights and a line about it. Rx items go to the
 * prescription flow instead of the cart.
 */
export function ProductDetail({ product }: { product: ProductDto }) {
  const styles = useStyles();
  const cart = useCartDraft();
  const commodity = COMMODITIES.find((c) => c.productId === product.id);
  const variants = product.variants ?? [];
  // A commodity opens on the size the home screen sells (1 kg); anything else on its first size with stock.
  const [variantId, setVariantId] = useState(
    () =>
      variants.find((v) => v.id === commodity?.variantId && v.stockCount > 0)?.id ??
      (variants.find((v) => v.stockCount > 0) ?? variants[0])?.id,
  );
  const variant = variants.find((v) => v.id === variantId) ?? variants[0];
  const [imageFailed, setImageFailed] = useState(false);

  const price = variant?.price ?? product.price ?? 0;
  const stock = variant?.stockCount ?? product.stockCount ?? 0;
  const unit = variant?.label ?? product.pack;
  const label = unit ? `${product.name}, ${unit}` : product.name;
  const action = resolveCartAction({
    productId: product.id,
    name: product.name,
    requiresPrescription: product.requiresPrescription,
  });

  return (
    <View style={styles.page}>
      <View style={styles.media}>
        {imageFailed || !product.image ? (
          <Icon name={commodity?.icon ?? 'shopping-basket'} size={48} color="brand" />
        ) : (
          <Image
            source={product.image}
            contentFit="cover"
            transition={200}
            style={[styles.image, product.showStock && stock === 0 && styles.dimmed]}
            onError={() => setImageFailed(true)}
            accessible={false}
          />
        )}
      </View>

      <View style={styles.titleBlock}>
        <AppText variant="hero" accessibilityRole="header">
          {product.name}
        </AppText>
        {(product.origin ?? product.useFor) ? (
          <AppText variant="body" color="textMuted">
            {product.origin ?? product.useFor}
          </AppText>
        ) : null}
      </View>

      {variants.length > 1 ? (
        <View style={styles.sizes} accessibilityRole="radiogroup" accessibilityLabel="Size">
          {variants.map((v) => {
            const selected = v.id === variant?.id;
            return (
              <Pressable
                key={v.id}
                onPress={() => setVariantId(v.id)}
                accessibilityRole="radio"
                accessibilityState={{ selected }}
                className="active:opacity-70"
                style={[styles.size, selected && styles.sizeSelected]}>
                <AppText variant={selected ? 'labelSelected' : 'label'} color={selected ? 'onBrand' : 'text'}>
                  {v.label}
                  {product.showStock && v.stockCount === 0 ? ' (sold out)' : ''}
                </AppText>
              </Pressable>
            );
          })}
        </View>
      ) : null}

      <View style={styles.buyRow}>
        <View style={styles.fill}>
          <View style={styles.price}>
            <AppText variant="hero">{formatCurrency(price)}</AppText>
            {unit ? (
              <AppText variant="body" color="textMuted">
                / {unit}
              </AppText>
            ) : null}
          </View>
          {product.showStock ? <StockLine stockCount={stock} /> : null}
        </View>
        {action.kind === 'prescription' ? (
          <Pressable
            onPress={() => router.push('/prescription/upload' as never)}
            accessibilityRole="button"
            className="active:opacity-70"
            style={styles.rxBtn}>
            <AppText variant="button" color="brand">
              {action.label}
            </AppText>
          </Pressable>
        ) : (
          <View style={styles.stepper}>
            <QuantityControl
              quantity={cart.quantityOf(product.id, variant?.id)}
              max={stock}
              label={label}
              onIncrement={() => cart.increment(product.id, stock, variant?.id)}
              onDecrement={() => cart.decrement(product.id, variant?.id)}
            />
          </View>
        )}
      </View>

      {commodity ? (
        <View style={styles.highlights}>
          {COMMODITY_HIGHLIGHTS.map((h) => (
            <View key={h.label} style={styles.highlight}>
              <Icon name={h.icon} size={24} color="brand" />
              <AppText variant="label" style={styles.center}>
                {h.label}
              </AppText>
            </View>
          ))}
        </View>
      ) : null}

      {commodity?.tagline ? (
        <View style={styles.about}>
          <AppText variant="cardTitle">About this product</AppText>
          <AppText variant="body" color="textMuted">
            {commodity.tagline}
          </AppText>
        </View>
      ) : null}
    </View>
  );
}

const useStyles = makeStyles((palette) =>
  StyleSheet.create({
    page: { gap: space.lg },
    fill: { flex: 1, minWidth: 0 },
    center: { textAlign: 'center' },
    media: {
      aspectRatio: 1.25,
      borderRadius: radii.card,
      backgroundColor: palette.brandTint,
      overflow: 'hidden',
      alignItems: 'center',
      justifyContent: 'center',
    },
    image: { width: '100%', height: '100%' },
    dimmed: { opacity: 0.45 },
    titleBlock: { gap: space.xs },
    sizes: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
    size: {
      minHeight: 40,
      paddingHorizontal: space.lg,
      justifyContent: 'center',
      borderRadius: radii.full,
      borderWidth: 1,
      borderColor: palette.border,
      backgroundColor: palette.surface,
    },
    sizeSelected: { backgroundColor: palette.brand, borderColor: palette.brand },
    buyRow: { flexDirection: 'row', alignItems: 'center', gap: space.md },
    price: { flexDirection: 'row', alignItems: 'baseline', gap: space.xs },
    stepper: { minWidth: 120 },
    rxBtn: {
      paddingHorizontal: space.lg,
      minHeight: 44,
      justifyContent: 'center',
      borderRadius: radii.search,
      borderWidth: 1,
      borderColor: palette.brand,
    },
    highlights: {
      flexDirection: 'row',
      borderRadius: radii.card,
      backgroundColor: palette.brandTint,
      paddingVertical: space.md,
    },
    highlight: { flex: 1, alignItems: 'center', gap: space.xs, paddingHorizontal: space.xs },
    about: { gap: space.xs },
  }),
);
