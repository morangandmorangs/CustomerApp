import { Redirect, Stack } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Image, Pressable, StyleSheet, TextInput, View } from 'react-native';

import { errorMessage } from '@/api/errors';
import { useFavouriteShops, useSetFavourite, useShopSearch, type ShopDto } from '@/api/shops';
import { ScreenScroll } from '@/components/catalog/screen-scroll';
import { AppText } from '@/components/ui/app-text';
import { Icon } from '@/components/ui/icon';
import { radii, sizes, space, typography } from '@/constants/tokens';
import { useAppSelector } from '@/store/hooks';
import { selectIsAuthenticated } from '@/store/slices/auth-slice';
import { makeStyles, useTheme } from '@/theme/theme-provider';

function ShopRow({ shop, onToggle, busy }: { shop: ShopDto; onToggle: () => void; busy: boolean }) {
  const styles = useStyles();
  const details = [shop.area, shop.distanceKm !== undefined ? `${shop.distanceKm} km away` : undefined].filter(Boolean).join(' · ');
  return (
    <View style={styles.row}>
      {shop.photoUrl ? (
        <Image source={{ uri: shop.photoUrl }} style={styles.photo} accessibilityIgnoresInvertColors />
      ) : (
        <View style={[styles.photo, styles.photoFallback]}>
          <Icon name="store" size={26} color="textMuted" />
        </View>
      )}
      <View style={styles.rowText}>
        <AppText variant="cardTitle">{shop.name}</AppText>
        {details ? (
          <AppText variant="caption" color="textMuted">
            {details}
          </AppText>
        ) : null}
        {/* Status is text, never colour alone. */}
        <AppText variant="caption" color={shop.isOpen ? 'brand' : 'textMuted'}>
          {shop.isOpen ? 'Open now' : 'Closed right now'}
        </AppText>
      </View>
      <Pressable
        onPress={onToggle}
        disabled={busy}
        accessibilityRole="button"
        accessibilityLabel={shop.isFavourite ? `Remove ${shop.name} from favourites` : `Add ${shop.name} to favourites`}
        accessibilityState={{ selected: shop.isFavourite }}
        className="active:opacity-60"
        style={styles.heart}>
        <Icon name="heart" size={24} color={shop.isFavourite ? 'brand' : 'textMuted'} filled={shop.isFavourite} />
      </Pressable>
    </View>
  );
}

export default function ShopsScreen() {
  const styles = useStyles();
  const { palette } = useTheme();
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const [text, setText] = useState('');
  const query = text.trim();
  const search = useShopSearch(query, { enabled: isAuthenticated });
  const favourites = useFavouriteShops({ enabled: isAuthenticated && query === '' });
  const setFavourite = useSetFavourite();

  if (!isAuthenticated) return <Redirect href={'/sign-in?redirect=/shops' as never} />;

  const toggle = (shop: ShopDto) => setFavourite.mutate({ shopId: shop.id, favourite: !shop.isFavourite });
  const mine = query === '' ? (favourites.data ?? []) : [];
  const others = (search.data ?? []).filter((s) => query !== '' || !s.isFavourite);

  return (
    <ScreenScroll>
      <Stack.Screen options={{ title: 'Shops' }} />
      <AppText variant="hero" accessibilityRole="header">
        Shops near you
      </AppText>
      <AppText variant="body" color="textMuted">
        Mark a shop as a favourite and your orders go to it first. Otherwise the nearest shop with your items gets them.
      </AppText>

      <View style={styles.searchBox}>
        <Icon name="search" size={20} color="textMuted" />
        <TextInput
          value={text}
          onChangeText={setText}
          placeholder="Search shops by name or area"
          placeholderTextColor={palette.textMuted}
          accessibilityLabel="Search shops"
          returnKeyType="search"
          maxLength={60}
          autoCorrect={false}
          style={styles.searchInput}
        />
        {text ? (
          <Pressable onPress={() => setText('')} accessibilityRole="button" accessibilityLabel="Clear search" className="active:opacity-60">
            <Icon name="x" size={20} color="textMuted" />
          </Pressable>
        ) : null}
      </View>

      {setFavourite.isError ? (
        <AppText variant="caption" color="badge" accessibilityRole="alert">
          {errorMessage(setFavourite.error, 'Could not update your favourites.')}
        </AppText>
      ) : null}

      {mine.length > 0 ? (
        <>
          <AppText variant="h2">Your favourites</AppText>
          {mine.map((shop) => (
            <ShopRow key={shop.id} shop={shop} onToggle={() => toggle(shop)} busy={setFavourite.isPending} />
          ))}
        </>
      ) : null}

      <AppText variant="h2">{query ? 'Results' : 'Nearby'}</AppText>
      {search.isLoading ? (
        <ActivityIndicator color={palette.brand} />
      ) : search.isError ? (
        <AppText variant="body" color="badge">
          {errorMessage(search.error, 'Could not load shops.')}
        </AppText>
      ) : others.length === 0 ? (
        <AppText variant="body" color="textMuted">
          {query ? 'No shops match that.' : 'No other shops yet.'}
        </AppText>
      ) : (
        others.map((shop) => <ShopRow key={shop.id} shop={shop} onToggle={() => toggle(shop)} busy={setFavourite.isPending} />)
      )}
    </ScreenScroll>
  );
}

const useStyles = makeStyles((palette) =>
  StyleSheet.create({
    searchBox: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: space.sm,
      minHeight: sizes.touch,
      paddingHorizontal: space.md,
      borderRadius: radii.search,
      borderWidth: 1,
      borderColor: palette.border,
      backgroundColor: palette.surface,
    },
    searchInput: { ...typography.search, flex: 1, color: palette.text },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: space.md,
      padding: space.md,
      borderRadius: radii.card,
      borderWidth: 1,
      borderColor: palette.border,
      backgroundColor: palette.surface,
    },
    photo: { width: 56, height: 56, borderRadius: radii.card },
    photoFallback: { alignItems: 'center', justifyContent: 'center', backgroundColor: palette.bg },
    rowText: { flex: 1, gap: 2 },
    heart: { width: sizes.touch, height: sizes.touch, alignItems: 'center', justifyContent: 'center' },
  }),
);
