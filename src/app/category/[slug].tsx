import { router, Stack, useLocalSearchParams } from 'expo-router';
import { Fragment } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';

import { CartBar, useCartBarSpace } from '@/components/catalog/cart-bar';
import { Notice } from '@/components/catalog/notice';
import { ProductsList } from '@/components/catalog/products-list';
import { RestaurantCard } from '@/components/catalog/restaurant-card';
import { ScreenScroll } from '@/components/catalog/screen-scroll';
import { AppText } from '@/components/ui/app-text';
import { Icon } from '@/components/ui/icon';
import { Tag } from '@/components/ui/tag';
import { radii, space } from '@/constants/tokens';
import { CATEGORIES } from '@/data/catalog/categories';
import { useRestaurants } from '@/api/customer';
import { makeStyles, useTheme } from '@/theme/theme-provider';

export default function CategoryScreen() {
  const styles = useStyles();
  const cartBarSpace = useCartBarSpace();
  const { palette } = useTheme();
  // `sub` (comma-separated sub-category slugs) and `title` narrow the aisle, as the home screen's
  // "Shop by Category" cards do; without them it lists the whole category.
  const { slug, sub, title } = useLocalSearchParams<{ slug: string; sub?: string; title?: string }>();
  const category = CATEGORIES.find((c) => c.slug === slug);
  const wanted = sub?.split(',') ?? [];
  const subCategories = category?.subCategories.filter((s) => wanted.includes(s.slug)) ?? [];
  const { data: restaurants, isLoading: loadingRestaurants, isError: restaurantsFailed, refetch } =
    useRestaurants({ enabled: slug === 'food' });

  if (!category) {
    return (
      <ScreenScroll>
        <Stack.Screen options={{ title: 'Category' }} />
        <AppText variant="hero">Category not found</AppText>
        <AppText variant="body" color="textMuted">
          We don&apos;t have a &quot;{slug}&quot; aisle.
        </AppText>
      </ScreenScroll>
    );
  }

  return (
    // The cart bar floats over the aisle once something is in the cart, so the shopper can check out from here.
    <View style={styles.screen}>
      <ScreenScroll bottomSpace={cartBarSpace}>
        <Stack.Screen options={{ title: title ?? category.title }} />
        <View style={styles.head}>
          <View style={styles.icon}>
            <Icon name={category.icon} size={24} color="brand" />
          </View>
          <View style={styles.headText}>
            <AppText variant="h2" accessibilityRole="header">
              {title ?? category.title}
            </AppText>
            <AppText variant="caption" color="textMuted">
              {category.subtitle}
            </AppText>
          </View>
        </View>

        {category.notice && <Notice text={category.notice} />}

        {category.slug === 'food' &&
          (loadingRestaurants ? (
            <ActivityIndicator color={palette.brand} />
          ) : restaurantsFailed || !restaurants ? (
            <AppText variant="body" color="textMuted" onPress={() => void refetch()} accessibilityRole="button">
              Couldn&apos;t load restaurants. Tap to try again.
            </AppText>
          ) : restaurants.length === 0 ? (
            <AppText variant="body" color="textMuted">
              No kitchens yet.
            </AppText>
          ) : (
            restaurants.map((r) => <RestaurantCard key={r.id} restaurant={r} />)
          ))}

        {category.slug === 'medicine' && (
          <>
            <View style={styles.rx}>
              <View style={styles.rxHead}>
                <AppText variant="cardTitle">Prescription medicines</AppText>
                <Tag tone="rx" label="RX" />
              </View>
              <AppText variant="body" color="textMuted">
                Upload a photo or PDF of your prescription. A licensed pharmacist checks it before anything is
                dispensed, and will call you if a substitution is needed.
              </AppText>
              <Pressable
                onPress={() => router.push('/prescription/upload' as never)}
                accessibilityRole="button"
                style={styles.rxBtn}>
                <Icon name="upload" size={18} color="onBrand" />
                <AppText variant="button" color="onBrand">
                  Upload prescription
                </AppText>
              </Pressable>
            </View>
            <AppText variant="h2">Over-the-counter</AppText>
            <AppText variant="caption" color="textMuted">
              No prescription needed here.
            </AppText>
          </>
        )}

        {category.slug !== 'food' &&
          (subCategories.length > 0 ? (
            subCategories.map((s) => (
              <Fragment key={s.slug}>
                {subCategories.length > 1 ? <AppText variant="cardTitle">{s.label}</AppText> : null}
                <ProductsList category={category.slug} subCategory={s.slug} />
              </Fragment>
            ))
          ) : (
            <ProductsList category={category.slug} />
          ))}
      </ScreenScroll>
      <CartBar />
    </View>
  );
}

const useStyles = makeStyles((palette) => StyleSheet.create({
  screen: { flex: 1 },
  head: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  headText: { flex: 1 },
  icon: { width: 48, height: 48, borderRadius: radii.full, backgroundColor: palette.brandTint, alignItems: 'center', justifyContent: 'center' },
  rx: { backgroundColor: palette.surface, borderRadius: radii.card, borderWidth: 1, borderColor: palette.border, padding: space.lg, gap: space.md },
  rxHead: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  rxBtn: { minHeight: 48, borderRadius: radii.search, backgroundColor: palette.brand, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space.sm },
}));
