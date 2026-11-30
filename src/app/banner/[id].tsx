import { Image } from 'expo-image';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { ActivityIndicator, StyleSheet } from 'react-native';

import { useBanner } from '@/api/banners';
import { ApiError, errorMessage } from '@/api/errors';
import { ScreenScroll } from '@/components/catalog/screen-scroll';
import { BannerArtPanel, bannerTheme } from '@/components/home/banner-art';
import { OfferTag } from '@/components/home/home-banners';
import { AppText } from '@/components/ui/app-text';
import { PrimaryButton } from '@/components/ui/primary-button';
import { radii } from '@/constants/tokens';
import { pictureBannerLook } from '@/lib/colour';
import { makeStyles, useTheme } from '@/theme/theme-provider';

/** One banner, opened from the home screen: the picture, the offer and the full description. */
export default function BannerScreen() {
  const styles = useStyles();
  const { palette } = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: banner, isPending, error } = useBanner(id);

  if (isPending) {
    return (
      <ScreenScroll>
        <ActivityIndicator color={palette.brand} />
      </ScreenScroll>
    );
  }

  if (!banner) {
    // A 404 means the admin hid or deleted it since the home screen loaded.
    const ended = error instanceof ApiError && error.status === 404;
    return (
      <ScreenScroll>
        <AppText variant="h2">{ended ? 'This offer has ended' : "Couldn't load this offer"}</AppText>
        <AppText variant="body" color="textMuted">
          {ended ? 'Take a look at what else is on today.' : errorMessage(error)}
        </AppText>
        <PrimaryButton label="Back to home" onPress={() => router.navigate('/')} />
      </ScreenScroll>
    );
  }

  const theme = banner.design ? bannerTheme(banner.design) : undefined;

  return (
    <ScreenScroll>
      <Stack.Screen options={{ title: banner.title }} />
      {banner.design ? (
        <BannerArtPanel design={banner.design} style={styles.image} />
      ) : (
        <Image source={banner.image} contentFit="cover" style={styles.image} accessible={false} />
      )}
      {banner.offerText ? (
        <OfferTag
          text={banner.offerText}
          colors={
            theme
              ? { background: theme.tag, ink: theme.tagInk }
              : { background: pictureBannerLook(banner.color).tag, ink: pictureBannerLook(banner.color).tagInk }
          }
        />
      ) : null}
      <AppText variant="hero" accessibilityRole="header">
        {banner.title}
      </AppText>
      {banner.description ? (
        <AppText variant="body" color="textMuted">
          {banner.description}
        </AppText>
      ) : null}
      <PrimaryButton label="Start shopping" onPress={() => router.navigate('/categories')} />
    </ScreenScroll>
  );
}

const useStyles = makeStyles((palette) => StyleSheet.create({
  image: {
    width: '100%',
    aspectRatio: 2,
    borderRadius: radii.card,
    backgroundColor: palette.border,
  },
}));
