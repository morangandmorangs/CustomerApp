import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Animated, { useReducedMotion } from 'react-native-reanimated';

import { AppText } from '@/components/ui/app-text';
import { Icon } from '@/components/ui/icon';
import { Skeleton } from '@/components/ui/skeleton';
import { radii, sizes, space } from '@/constants/tokens';
import { HOME_CATEGORIES, type HomeCategory } from '@/data/catalog/home-categories';
import { mix } from '@/lib/colour';
import { makeStyles, useTheme } from '@/theme/theme-provider';

import { SectionHeader, SectionHeaderSkeleton } from './section-header';

/**
 * A scrolling row of category cards: a 76px box with the name under it. The
 * photo sits inset in the box, so the box shows as a frame in a soft tint of
 * `tint`, the colour of the banner in view (`bannerColour`), easing to the next
 * as the carousel moves; without one it keeps the `tile` cream. "View All"
 * opens the Categories tab.
 */
export function CategorySection({ tint }: { tint?: string }) {
  const styles = useStyles();
  const { palette } = useTheme();
  const reduceMotion = useReducedMotion();
  const box = tint
    ? { backgroundColor: mix(palette.surface, tint, 0.45), borderColor: mix(palette.surface, tint, 0.7) }
    : { backgroundColor: palette.tile, borderColor: palette.tileBorder };
  const transition = {
    transitionProperty: ['backgroundColor', 'borderColor'],
    transitionDuration: reduceMotion ? 0 : 400,
  } as const;

  return (
    <View style={styles.section}>
      <SectionHeader title="Shop by Category" onSeeAll={() => router.navigate('/categories')} />
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.bleed}
        contentContainerStyle={styles.track}>
        {HOME_CATEGORIES.map((category) => (
          <CategoryCard key={category.id} category={category} boxStyle={[box, transition]} />
        ))}
      </ScrollView>
    </View>
  );
}

function CategoryCard({
  category,
  boxStyle,
}: {
  category: HomeCategory;
  boxStyle: object[];
}) {
  const styles = useStyles();
  const [imageFailed, setImageFailed] = useState(false);
  return (
    <Pressable
      onPress={() =>
        router.push({
          pathname: '/category/[slug]',
          params: {
            slug: category.category,
            title: category.name,
            ...(category.subCategories ? { sub: category.subCategories.join(',') } : {}),
          },
        })
      }
      accessibilityRole="button"
      accessibilityLabel={`Shop ${category.name}`}
      className="active:opacity-75"
      style={styles.card}>
      <Animated.View style={[styles.box, ...boxStyle]}>
        {imageFailed || !category.image ? (
          <Icon name="shopping-basket" size={28} color="brand" />
        ) : (
          <Image
            source={category.image}
            contentFit="cover"
            transition={200}
            style={styles.image}
            onError={() => setImageFailed(true)}
            accessible={false}
          />
        )}
      </Animated.View>
      <AppText variant="tileLabel" numberOfLines={1} style={styles.label}>
        {category.name}
      </AppText>
    </Pressable>
  );
}

export function CategorySectionSkeleton() {
  const styles = useStyles();
  return (
    <View style={styles.section}>
      <SectionHeaderSkeleton />
      <View style={[styles.bleed, styles.track, styles.skeletonRow]}>
        {HOME_CATEGORIES.map((c) => (
          <View key={c.id} style={styles.card}>
            <Skeleton width={sizes.categoryImage} height={sizes.categoryImage} radius={radii.tile} />
            <Skeleton width={52} height={10} style={styles.label} />
          </View>
        ))}
      </View>
    </View>
  );
}

const useStyles = makeStyles(() =>
  StyleSheet.create({
    section: { gap: space.md },
    bleed: { marginHorizontal: -space.gutter },
    track: { paddingHorizontal: space.gutter, gap: space.md },
    skeletonRow: { flexDirection: 'row', overflow: 'hidden' },
    card: { width: sizes.categoryCard, alignItems: 'center' },
    box: {
      width: sizes.categoryImage,
      height: sizes.categoryImage,
      padding: space.xs,
      borderRadius: radii.tile,
      borderWidth: 1,
      alignItems: 'center',
      justifyContent: 'center',
    },
    image: { width: '100%', height: '100%', borderRadius: radii.tile - space.xs },
    label: { marginTop: space.sm, textAlign: 'center' },
  }),
);
