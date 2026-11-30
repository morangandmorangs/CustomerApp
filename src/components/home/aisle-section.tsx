import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { useProducts, type ProductDto, type ProductFilter } from '@/api/products';
import { AppText } from '@/components/ui/app-text';
import { Icon } from '@/components/ui/icon';
import { Skeleton } from '@/components/ui/skeleton';
import { formatCurrency } from '@/config/app-config';
import { radii, space } from '@/constants/tokens';
import { CATEGORIES } from '@/data/catalog/categories';
import { COMMODITIES } from '@/data/catalog/commodities';
import { makeStyles } from '@/theme/theme-provider';
import { chunk } from '@/utils/chunk';

import { SectionHeader, SectionHeaderSkeleton } from './section-header';

const COLUMNS = 3;

/** What one tile offers: the fixed pack, or the first size with stock. */
function packOf(product: ProductDto) {
  const size = product.variants?.find((v) => v.stockCount > 0) ?? product.variants?.[0];
  return size
    ? { unit: size.label, price: size.price, stock: size.stockCount }
    : { unit: product.pack, price: product.price, stock: product.stockCount ?? 0 };
}

type AisleSectionProps = {
  title: string;
  subtitle?: string;
  /** Which products to list. Pass `includeSoldOut` so items no shop sells yet show as "Coming soon". */
  filter: ProductFilter;
  /** Leaves out products the screen already shows elsewhere. */
  exclude?: (product: ProductDto) => boolean;
  /** Rows shown before "Show all"; every row when absent. */
  collapsedRows?: number;
};

/**
 * Catalogue items as a three-column grid of tiles. An item with no stock is
 * still waiting for the admin to confirm it and a shop to sell it, so it shows
 * "Coming soon" instead of a price. Once a shop stocks it, the tile shows the
 * price and opens the product page to buy.
 */
export function AisleSection({ title, subtitle, filter, exclude, collapsedRows }: AisleSectionProps) {
  const styles = useStyles();
  const [expanded, setExpanded] = useState(false);
  const { data, isLoading, isError, refetch } = useProducts(filter);

  if (isLoading) return <AisleSectionSkeleton />;

  if (isError) {
    return (
      <View style={styles.section}>
        <SectionHeader title={title} />
        <View style={styles.errorRow} accessibilityRole="alert">
          <Icon name="triangle-alert" size={18} color="badge" />
          <AppText variant="caption" color="text" style={styles.fill}>
            Couldn&apos;t load these items.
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
      </View>
    );
  }

  const products = exclude ? (data ?? []).filter((p) => !exclude(p)) : (data ?? []);
  if (products.length === 0) return null;

  const rows = chunk(products, COLUMNS);
  const collapsible = collapsedRows !== undefined && rows.length > collapsedRows;
  const shown = collapsible && !expanded ? rows.slice(0, collapsedRows) : rows;

  return (
    <View style={styles.section}>
      <SectionHeader title={title} subtitle={subtitle} />
      {shown.map((row) => (
        <View key={row[0].id} style={styles.row}>
          {row.map((product) => (
            <AisleTile key={product.id} product={product} />
          ))}
          {Array.from({ length: COLUMNS - row.length }, (_, i) => (
            <View key={`pad-${i}`} style={styles.fill} />
          ))}
        </View>
      ))}
      {collapsible ? (
        <Pressable
          onPress={() => setExpanded((open) => !open)}
          accessibilityRole="button"
          accessibilityState={{ expanded }}
          className="active:opacity-70"
          style={styles.more}>
          <AppText variant="link" color="brand">
            {expanded ? 'Show fewer' : `Show all ${products.length}`}
          </AppText>
          <Icon name={expanded ? 'chevron-up' : 'chevron-down'} size={16} color="brand" />
        </Pressable>
      ) : null}
    </View>
  );
}

function AisleTile({ product }: { product: ProductDto }) {
  const styles = useStyles();
  const [imageFailed, setImageFailed] = useState(false);
  const pack = packOf(product);
  const available = pack.price !== undefined && pack.stock > 0;

  return (
    <Pressable
      disabled={!available}
      onPress={() => router.push({ pathname: '/product/[id]', params: { id: product.id } })}
      accessibilityRole={available ? 'button' : undefined}
      accessibilityLabel={available ? product.name : `${product.name}, coming soon`}
      className="active:opacity-80"
      style={[styles.tile, styles.fill]}>
      <View style={styles.media}>
        {imageFailed || !product.image ? (
          <Icon name="shopping-basket" size={28} color="brand" />
        ) : (
          <Image
            source={product.image}
            contentFit="cover"
            transition={200}
            style={[styles.image, !available && styles.dimmed]}
            onError={() => setImageFailed(true)}
            accessible={false}
          />
        )}
      </View>
      <View style={styles.text}>
        <AppText variant="label" numberOfLines={2}>
          {product.name}
        </AppText>
        {pack.unit ? (
          <AppText variant="caption" color="textMuted" numberOfLines={1}>
            {pack.unit}
          </AppText>
        ) : null}
        {available && pack.price !== undefined ? (
          <AppText variant="deliveryTitle">{formatCurrency(pack.price)}</AppText>
        ) : (
          <AppText variant="labelActive" color="brand" numberOfLines={1}>
            Coming soon
          </AppText>
        )}
      </View>
    </Pressable>
  );
}

/** The whole grocery aisle, three rows until "Show all". */
export function GrocerySection() {
  return (
    <AisleSection
      title="Grocery"
      subtitle="Kitchen staples, coming soon to shops near you."
      filter={{ category: 'grocery', includeSoldOut: 'true' }}
      collapsedRows={3}
    />
  );
}

/**
 * The Grocery chip's view: the grocery aisle one section at a time (rice, atta
 * and dal; oil, ghee and spices; ...), every item shown. A section with
 * nothing in it is left out.
 */
export function GroceryAisles() {
  const grocery = CATEGORIES.find((c) => c.slug === 'grocery');
  return grocery?.subCategories.map((sub) => (
    <AisleSection
      key={sub.slug}
      title={sub.label}
      filter={{ category: 'grocery', subCategory: sub.slug, includeSoldOut: 'true' }}
    />
  ));
}

const commodityIds = new Set(COMMODITIES.map((c) => c.productId));

/**
 * The rest of the catalogue at the foot of the home screen: everything that
 * isn't a commodity or grocery (vegetables, meat and fish, sweets, medicines),
 * every row shown, so the page ends on items rather than empty space.
 */
export function MoreToExploreSection() {
  return (
    <AisleSection
      title="More to explore"
      subtitle="Fresh produce, meat, sweets and medicines from shops near you."
      filter={{ includeSoldOut: 'true' }}
      exclude={(p) => p.category === 'grocery' || commodityIds.has(p.id)}
    />
  );
}

export function AisleSectionSkeleton() {
  const styles = useStyles();
  return (
    <View style={styles.section}>
      <SectionHeaderSkeleton />
      {[0, 1].map((r) => (
        <View key={r} style={styles.row}>
          {Array.from({ length: COLUMNS }, (_, c) => (
            <Skeleton key={c} radius={radii.card} height={190} style={styles.fill} />
          ))}
        </View>
      ))}
    </View>
  );
}

const useStyles = makeStyles((palette) =>
  StyleSheet.create({
    section: { gap: space.md },
    row: { flexDirection: 'row', gap: space.sm },
    fill: { flex: 1, minWidth: 0 },
    tile: {
      backgroundColor: palette.surface,
      borderRadius: radii.card,
      borderWidth: 1,
      borderColor: palette.border,
      overflow: 'hidden',
    },
    media: {
      aspectRatio: 1,
      backgroundColor: palette.brandTint,
      alignItems: 'center',
      justifyContent: 'center',
    },
    image: { width: '100%', height: '100%' },
    dimmed: { opacity: 0.45 },
    text: { padding: space.sm, gap: space.xxs },
    more: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: space.xs,
      paddingVertical: space.sm,
    },
    errorRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: space.sm,
      paddingLeft: space.md,
      borderRadius: radii.search,
      backgroundColor: palette.surface,
    },
    retry: { flexDirection: 'row', alignItems: 'center', gap: space.xs, padding: space.md },
  }),
);
