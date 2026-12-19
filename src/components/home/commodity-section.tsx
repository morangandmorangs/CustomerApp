import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { useProducts, type ProductDto } from '@/api/products';
import { QuantityControl } from '@/components/catalog/quantity-control';
import { StockLine } from '@/components/catalog/stock-line';
import { AppText } from '@/components/ui/app-text';
import { Icon } from '@/components/ui/icon';
import { Skeleton } from '@/components/ui/skeleton';
import { formatCurrency } from '@/config/app-config';
import { radii, sizes, space } from '@/constants/tokens';
import { COMMODITIES, COMMODITY_UNIT, type Commodity } from '@/data/catalog/commodities';
import { useCartDraft } from '@/hooks/use-cart-draft';
import { makeStyles } from '@/theme/theme-provider';

import { SectionHeader, SectionHeaderSkeleton } from './section-header';

const TITLE = 'Popular in Your Area';
const SUBTITLE = 'Fresh picks from nearby shops';

/** One commodity as the shopper buys it: the 1 kg size, or the fixed pack. */
type Offer = {
  commodity: Commodity;
  name: string;
  image?: string | number;
  variantId?: string;
  unit: string;
  /** Absent while the product is sold out or missing from the catalogue. */
  price?: number;
  stock: number;
  showStock: boolean;
};

function offerOf(commodity: Commodity, product: ProductDto | undefined): Offer {
  const fallback = { commodity, name: commodity.name, unit: COMMODITY_UNIT, stock: 0, showStock: false };
  if (!product) return fallback;
  const base = { ...fallback, name: product.name, image: product.image, showStock: product.showStock };
  const variants = product.variants ?? [];
  if (variants.length === 0) {
    return { ...base, unit: product.pack ?? COMMODITY_UNIT, price: product.price, stock: product.stockCount ?? 0 };
  }
  // The catalogue dropped the 1 kg size: nothing to buy here.
  const size = variants.find((v) => v.id === commodity.variantId);
  return size ? { ...base, variantId: size.id, unit: size.label, price: size.price, stock: size.stockCount } : base;
}

/**
 * The home screen's products for now: the commodities as a rail of cards, the
 * main one first with its tag. The rail bleeds to the screen edges and the third
 * card peeks in on a phone, so shoppers know to swipe.
 */
export function CommoditySection() {
  const styles = useStyles();
  const { data, isLoading, isError, refetch } = useProducts();

  if (isLoading) return <CommoditySectionSkeleton />;

  const byId = new Map((data ?? []).map((p) => [p.id, p]));
  // Only products an admin has added; nothing is shown for a commodity missing from the catalogue.
  const offers = COMMODITIES.filter((c) => byId.has(c.productId)).map((c) => offerOf(c, byId.get(c.productId)));
  // The main product leads the rail.
  const ordered = [...offers.filter((o) => o.commodity.main), ...offers.filter((o) => !o.commodity.main)];

  return (
    <View style={styles.section}>
      <SectionHeader title={TITLE} subtitle={SUBTITLE} />
      {isError ? (
        <View style={styles.errorRow} accessibilityRole="alert">
          <Icon name="triangle-alert" size={18} color="badge" />
          <AppText variant="caption" color="text" style={styles.fill}>
            Couldn&apos;t load today&apos;s prices.
          </AppText>
          <Pressable
            onPress={() => refetch()}
            accessibilityRole="button"
            className="active:opacity-70"
            style={styles.retry}>
            <Icon name="rotate-ccw" size={16} color="brand" />
            <AppText variant="link" color="brand">
              Try again
            </AppText>
          </Pressable>
        </View>
      ) : null}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.bleed}
        contentContainerStyle={styles.track}>
        {ordered.map((offer) => (
          <CommodityCard key={offer.commodity.productId} offer={offer} />
        ))}
      </ScrollView>
    </View>
  );
}

function Price({ offer }: { offer: Offer }) {
  const styles = useStyles();
  if (offer.price === undefined) {
    return (
      <AppText variant="caption" color="textMuted">
        Price when back in stock
      </AppText>
    );
  }
  return (
    <View style={styles.price}>
      <AppText variant="cardTitle">{formatCurrency(offer.price)}</AppText>
      <AppText variant="caption" color="textMuted">
        / {offer.unit}
      </AppText>
    </View>
  );
}

function CommodityCard({ offer }: { offer: Offer }) {
  const styles = useStyles();
  const cart = useCartDraft();
  const [imageFailed, setImageFailed] = useState(false);
  const { commodity, variantId, stock } = offer;
  const label = `${offer.name}, ${offer.unit}`;
  const soldOut = offer.price === undefined || stock === 0;

  return (
    <View style={styles.card}>
      <Pressable
        onPress={() => router.push({ pathname: '/product/[id]', params: { id: commodity.productId } })}
        accessibilityRole="button"
        accessibilityLabel={commodity.main ? `${offer.name}, main product` : offer.name}
        className="active:opacity-80">
        <View style={styles.media}>
          {imageFailed || !offer.image ? (
            <Icon name={commodity.icon} size={32} color="brand" />
          ) : (
            <Image
              source={offer.image}
              contentFit="cover"
              transition={200}
              style={[styles.image, soldOut && styles.dimmed]}
              onError={() => setImageFailed(true)}
              accessible={false}
            />
          )}
          {commodity.main ? (
            <View style={styles.mainTag}>
              <Icon name="star" size={11} color="accentInk" />
              <AppText variant="pill" color="accentInk">
                Main Product
              </AppText>
            </View>
          ) : null}
        </View>
        <View style={styles.text}>
          <AppText variant="deliveryTitle" numberOfLines={1}>
            {offer.name}
          </AppText>
          <Price offer={offer} />
          {offer.showStock ? <StockLine stockCount={stock} /> : null}
        </View>
      </Pressable>

      <View style={styles.foot}>
        <QuantityControl
          quantity={cart.quantityOf(commodity.productId, variantId)}
          max={soldOut ? 0 : stock}
          label={label}
          onIncrement={() => cart.increment(commodity.productId, stock, variantId)}
          onDecrement={() => cart.decrement(commodity.productId, variantId)}
        />
      </View>
    </View>
  );
}

export function CommoditySectionSkeleton() {
  const styles = useStyles();
  return (
    <View style={styles.section}>
      <SectionHeaderSkeleton />
      <View style={[styles.bleed, styles.track, styles.skeletonRow]}>
        {[0, 1, 2].map((i) => (
          <Skeleton key={i} radius={radii.tile} width={sizes.productCard} height={250} />
        ))}
      </View>
    </View>
  );
}

const useStyles = makeStyles((palette) =>
  StyleSheet.create({
    section: { gap: space.sm },
    fill: { flex: 1, minWidth: 0 },
    bleed: { marginHorizontal: -space.gutter },
    track: { paddingHorizontal: space.gutter, gap: space.sm + 2 },
    skeletonRow: { flexDirection: 'row', overflow: 'hidden' },
    card: {
      width: sizes.productCard,
      backgroundColor: palette.surface,
      borderRadius: radii.tile,
      borderWidth: 1,
      borderColor: palette.border,
      overflow: 'hidden',
      justifyContent: 'space-between',
    },
    media: {
      aspectRatio: 1.3,
      backgroundColor: palette.brandTint,
      alignItems: 'center',
      justifyContent: 'center',
    },
    dimmed: { opacity: 0.45 },
    image: { width: '100%', height: '100%' },
    mainTag: {
      position: 'absolute',
      top: space.sm,
      left: space.sm,
      flexDirection: 'row',
      alignItems: 'center',
      gap: space.xs - 1,
      paddingHorizontal: space.sm,
      paddingVertical: space.xxs + 1,
      borderRadius: radii.full,
      backgroundColor: palette.accent,
    },
    text: { paddingHorizontal: space.md, paddingTop: space.sm + 2, gap: space.xxs },
    price: { flexDirection: 'row', alignItems: 'baseline', gap: space.xs, flexWrap: 'wrap' },
    foot: { padding: space.md, paddingTop: space.sm + 2 },
    errorRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: space.sm,
      paddingLeft: space.md,
      borderRadius: radii.search,
      backgroundColor: palette.surface,
      borderWidth: 1,
      borderColor: palette.border,
    },
    retry: {
      minHeight: sizes.touch,
      flexDirection: 'row',
      alignItems: 'center',
      gap: space.xs,
      paddingHorizontal: space.md,
    },
  }),
);
