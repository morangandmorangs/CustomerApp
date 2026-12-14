import { useLocalSearchParams } from 'expo-router';
import { ActivityIndicator, ScrollView, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useProducts } from '@/api/products';
import { ProductCard } from '@/components/catalog/product-card';
import { AppText } from '@/components/ui/app-text';
import { space } from '@/constants/tokens';
import { makeStyles, useTheme } from '@/theme/theme-provider';

export default function SearchScreen() {
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  const { palette } = useTheme();
  const { q, voice } = useLocalSearchParams<{ q?: string; voice?: string }>();
  const term = q?.trim() ?? '';
  const { data, isLoading, isError, refetch } = useProducts(
    { search: term, includeSoldOut: 'true' },
    { enabled: term.length > 0 },
  );

  let body;
  if (voice) {
    body = <AppText color="textMuted">Voice search is coming soon.</AppText>;
  } else if (!term) {
    body = <AppText color="textMuted">Type what you are looking for in the search bar.</AppText>;
  } else if (isLoading) {
    body = <ActivityIndicator color={palette.brand} />;
  } else if (isError || !data) {
    body = (
      <AppText color="textMuted" onPress={() => void refetch()} accessibilityRole="button">
        Couldn&apos;t search. Tap to try again.
      </AppText>
    );
  } else if (data.length === 0) {
    body = <AppText color="textMuted">{`No items match "${term}".`}</AppText>;
  } else {
    body = data.map((product) => <ProductCard key={product.id} product={product} />);
  }

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + space.xl }]}>
      <AppText variant="hero" accessibilityRole="header">
        {term ? `Results for "${term}"` : 'Search'}
      </AppText>
      {body}
    </ScrollView>
  );
}

const useStyles = makeStyles((palette) =>
  StyleSheet.create({
    screen: { flex: 1, backgroundColor: palette.bg },
    content: { padding: space.lg, gap: space.md },
  }),
);
