import { Image } from 'expo-image';
import { useEffect, useRef, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, View, type ScrollViewInstance, type StyleProp, type ViewStyle } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';

import { useBanners, type BannerDto } from '@/api/banners';
import { AppText } from '@/components/ui/app-text';
import { Icon } from '@/components/ui/icon';
import { Skeleton } from '@/components/ui/skeleton';
import { appConfig } from '@/config/app-config';
import { radii, space } from '@/constants/tokens';
import { useDragScroll } from '@/hooks/use-drag-scroll';
import { pictureBannerLook, withAdminColours } from '@/lib/colour';

import { BannerArt, bannerTheme } from './banner-art';
import { makeStyles } from '@/theme/theme-provider';

/** Card shape (width / height). A long title or description makes the card taller instead of clipping. */
const CARD_RATIO = 2;
/** Height cap, so a card spanning a desktop browser stays a strip. */
const MAX_HEIGHT = 260;
/** Card width from which the text gets the large type, as on a desktop browser. */
const WIDE = 600;
/** How much of the next banner shows at the right edge, so shoppers know to swipe. */
const PEEK = 28;
/** Page dots under the strip: the current banner's dot is a pill. */
const DOT = 6;
const DOT_ACTIVE = 18;

/**
 * The admin's banners (GET /banners), lowest position first. One fills the
 * width; several form a carousel bleeding to the screen edges: swipe (or drag
 * with a mouse on web) and it snaps to a card, dots show which one is in view,
 * and it moves on by itself every few seconds unless a finger or mouse is on it
 * or the system asks for reduced motion. Nothing shows when there are none or
 * they fail to load: the rest of home still works.
 */
export function HomeBanners({
  onOpen,
  onActiveChange,
}: {
  onOpen: (banner: BannerDto) => void;
  /** The banner in view, each time it changes; other sections take its colour (`bannerColour`). */
  onActiveChange?: (banner: BannerDto | undefined) => void;
}) {
  const styles = useStyles();
  const { data, isPending, isError } = useBanners();
  // Measured rather than read from the window, so the static web render and the first client render agree.
  const [width, setWidth] = useState(0);
  const [active, setActive] = useState(0);
  const [held, setHeld] = useState(false);
  const scroller = useRef<ScrollViewInstance>(null);
  const reduceMotion = useReducedMotion();

  const count = data?.length ?? 0;
  const single = count === 1;
  const cardWidth = width - space.gutter * 2 - (single ? 0 : PEEK);
  const step = cardWidth + space.md;
  const carousel = !isError && count > 1 && width > 0;

  useDragScroll(scroller, step, carousel);

  const current = isError ? undefined : data?.[Math.min(active, count - 1)];
  useEffect(() => {
    onActiveChange?.(current);
  }, [current, onActiveChange]);

  // Restarts whenever the banner in view changes, so a swipe gets the full interval before the strip moves on.
  useEffect(() => {
    if (!carousel || held || reduceMotion) return;
    const id = setTimeout(
      () => scroller.current?.scrollTo({ x: offsetOf((active + 1) % count, count, step), animated: true }),
      appConfig.bannerIntervalMs
    );
    return () => clearTimeout(id);
  }, [active, carousel, count, held, reduceMotion, step]);

  if (isError || data?.length === 0) return null;

  return (
    <View
      style={styles.bleed}
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      onTouchStart={() => setHeld(true)}
      onTouchEnd={() => setHeld(false)}
      onTouchCancel={() => setHeld(false)}
      onPointerEnter={(e) => e.nativeEvent.pointerType === 'mouse' && setHeld(true)}
      onPointerLeave={(e) => e.nativeEvent.pointerType === 'mouse' && setHeld(false)}>
      {isPending ? (
        <View style={styles.inset}>
          <HomeBannersSkeleton />
        </View>
      ) : width > 0 ? (
        <>
          <ScrollView
            ref={scroller}
            horizontal
            scrollEnabled={!single}
            showsHorizontalScrollIndicator={false}
            snapToInterval={step}
            decelerationRate="fast"
            scrollEventThrottle={16}
            onScroll={(e) => setActive(Math.min(Math.round(e.nativeEvent.contentOffset.x / step), count - 1))}
            style={webSnap?.track}
            contentContainerStyle={styles.track}>
            {data.map((banner) => (
              <BannerCard
                key={banner.id}
                banner={banner}
                onPress={onOpen}
                width={cardWidth}
                style={webSnap?.card}
              />
            ))}
          </ScrollView>
          {carousel ? <PageDots count={count} active={active} /> : null}
        </>
      ) : null}
    </View>
  );
}

/** A banner's colour: its theme's for a design, the picture's own for a picture. */
export function bannerColour(banner: BannerDto) {
  return banner.design ? bannerTheme(banner.design).background : pictureBannerLook(banner.color).background;
}

/**
 * Where the strip stops to show banner `index`. The last card ends at the
 * gutter rather than starting there, so that one stops a peek short.
 */
function offsetOf(index: number, count: number, step: number) {
  return Math.min(index * step, (count - 1) * step - PEEK);
}

/** Which banner is in view. Decorative: each card is already its own button for screen readers. */
function PageDots({ count, active }: { count: number; active: number }) {
  const styles = useStyles();
  return (
    <View style={styles.dots} aria-hidden>
      {Array.from({ length: count }, (_, i) => (
        <View key={i} style={[styles.dot, i === active && styles.dotActive]} />
      ))}
    </View>
  );
}

function BannerCard({
  banner,
  onPress,
  width,
  style,
}: {
  banner: BannerDto;
  onPress: (banner: BannerDto) => void;
  width: number;
  style?: ViewStyle;
}) {
  const styles = useStyles();
  const wide = width >= WIDE;
  // How far across the card the text runs, in percent.
  const textEnd = wide ? 50 : 62;
  const height = Math.min(width / CARD_RATIO, MAX_HEIGHT);
  // A designed banner takes its colours from its theme, a picture from its own colour, and the
  // admin's chosen title, description and button colours go over either.
  const theme = banner.design ? bannerTheme(banner.design) : undefined;
  const look = withAdminColours(
    theme ? { ...theme, inkMuted: theme.ink, background: theme.background } : pictureBannerLook(banner.color),
    banner,
  );
  // Nothing covers a picture behind the text, so the words get a soft glow in the picture's own
  // colour (#RRGGBBAA), which keeps them readable where the picture gets busier.
  const halo = theme
    ? undefined
    : { textShadowColor: `${look.background}D9`, textShadowRadius: 8, textShadowOffset: { width: 0, height: 0 } };

  return (
    <Pressable
      onPress={() => onPress(banner)}
      accessibilityRole="button"
      accessibilityLabel={banner.offerText ? `${banner.offerText}: ${banner.title}` : banner.title}
      accessibilityHint="Opens the offer"
      className="active:opacity-85"
      style={[styles.card, style, { width, minHeight: height, backgroundColor: look.background }]}>
      {banner.design ? (
        <BannerArt design={banner.design} size={height} areaWidth={(width * (100 - textEnd)) / 100} />
      ) : banner.image ? (
        <>
          {/* Anchored right: pictures made for this layout keep their subject on the right, clear of the text. */}
          <Image
            source={banner.image}
            contentFit="cover"
            contentPosition="right"
            style={StyleSheet.absoluteFill}
            accessible={false}
          />
        </>
      ) : null}
      <View style={[styles.copy, wide && styles.copyWide, { width: `${textEnd}%` }]}>
        {banner.offerText ? (
          <OfferTag text={banner.offerText} colors={{ background: look.tag, ink: look.tagInk }} />
        ) : null}
        <AppText variant={wide ? 'hero' : 'cardTitle'} color={look.ink} numberOfLines={2} style={halo}>
          {banner.title}
        </AppText>
        {banner.description ? (
          <AppText variant={wide ? 'body' : 'caption'} color={look.inkMuted} numberOfLines={2} style={halo}>
            {banner.description}
          </AppText>
        ) : null}
        <View style={[styles.cta, { backgroundColor: look.button }]}>
          <AppText variant="link" color={look.buttonInk}>
            Shop Now
          </AppText>
          <Icon name="arrow-right" size={16} color={look.buttonInk} />
        </View>
      </View>
    </Pressable>
  );
}

/**
 * react-native-web ignores snapToInterval, so on web the browser snaps the
 * strip (CSS scroll snap): each card's left edge to the gutter, for touch,
 * trackpad and the mouse drag in use-drag-scroll.web.ts alike.
 */
const webSnap =
  Platform.OS === 'web'
    ? {
        track: { scrollSnapType: 'x mandatory' } as ViewStyle,
        card: { scrollSnapAlign: 'start', scrollMarginLeft: space.gutter } as ViewStyle,
      }
    : undefined;

/**
 * The offer line as a tag: amber by default, readable on the banner's green
 * and on a light screen; a designed banner passes its theme's tag colours.
 */
export function OfferTag({
  text,
  colors,
  style,
}: {
  text: string;
  colors?: { background: string; ink: string };
  style?: StyleProp<ViewStyle>;
}) {
  const styles = useStyles();
  return (
    <View style={[styles.tag, colors && { backgroundColor: colors.background }, style]}>
      <AppText variant="pill" color={colors?.ink ?? 'accentInk'}>
        {text}
      </AppText>
    </View>
  );
}

export function HomeBannersSkeleton() {
  const styles = useStyles();
  return <Skeleton width="100%" radius={radii.card} style={styles.skeleton} />;
}

const useStyles = makeStyles((palette) => StyleSheet.create({
  bleed: {
    marginHorizontal: -space.gutter,
  },
  inset: {
    paddingHorizontal: space.gutter,
  },
  track: {
    paddingHorizontal: space.gutter,
    gap: space.md,
  },
  // The background is the banner's colour, which also shows while the picture loads.
  card: {
    borderRadius: radii.card,
    overflow: 'hidden',
    justifyContent: 'center',
  },
  copy: {
    paddingVertical: space.lg,
    paddingLeft: space.lg,
    paddingRight: space.sm,
    gap: space.sm,
  },
  copyWide: {
    paddingVertical: space.xl,
    paddingLeft: space.section,
    gap: space.md,
  },
  cta: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm - 2,
    marginTop: space.xs,
    paddingHorizontal: space.md + 2,
    paddingVertical: space.sm,
    borderRadius: radii.bannerButton,
  },
  tag: {
    alignSelf: 'flex-start',
    paddingHorizontal: space.md,
    paddingVertical: space.xs,
    borderRadius: radii.full,
    backgroundColor: palette.accent,
  },
  skeleton: {
    aspectRatio: CARD_RATIO,
    maxHeight: MAX_HEIGHT,
  },
  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: space.xs + space.xxs,
    marginTop: space.md,
  },
  dot: {
    width: DOT,
    height: DOT,
    borderRadius: radii.full,
    backgroundColor: palette.border,
  },
  dotActive: {
    width: DOT_ACTIVE,
    backgroundColor: palette.brand,
  },
}));
