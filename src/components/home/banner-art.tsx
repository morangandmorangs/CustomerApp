import { useState, type ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import type { BannerDesign } from '@/api/banners';
import { Icon, type IconName } from '@/components/ui/icon';
import { bannerThemes, radii, sizes, type BannerTheme } from '@/constants/tokens';

/**
 * The icons each art key draws (localMart-BEE's BANNER_ARTS): the big one on
 * the disc, then the two small badges. localMart-Admin's preview mirrors this.
 */
const ARTS: Record<string, readonly [IconName, IconName, IconName]> = {
  produce: ['carrot', 'apple', 'leaf'],
  dairy: ['milk', 'egg', 'croissant'],
  'fish-meat': ['fish', 'drumstick', 'beef'],
  snacks: ['cookie', 'popcorn', 'cup-soda'],
  pharmacy: ['pill', 'heart-pulse', 'stethoscope'],
  festive: ['gift', 'sparkles', 'flame'],
  delivery: ['bike', 'clock', 'map-pin'],
  shops: ['store', 'shopping-basket', 'tag'],
  offers: ['badge-percent', 'tag', 'sparkles'],
  // Occasions
  diya: ['flame', 'sparkles', 'star'],
  colours: ['palette', 'droplets', 'sparkles'],
  moon: ['moon', 'star', 'sparkles'],
  harvest: ['wheat', 'sun', 'sprout'],
  flowers: ['flower-2', 'flower', 'leaf'],
  puja: ['bell', 'flower-2', 'flame'],
  christmas: ['tree-pine', 'gift', 'star'],
  rakhi: ['hand-heart', 'gift', 'sparkles'],
  sweets: ['cake-slice', 'candy', 'gift'],
  music: ['drum', 'sparkles', 'star'],
  sun: ['sunrise', 'sun', 'waves-horizontal'],
  flag: ['flag', 'star', 'sparkles'],
  prosperity: ['coins', 'gem', 'sparkles'],
  feather: ['feather', 'milk', 'sparkles'],
  'new-year': ['party-popper', 'sparkles', 'calendar'],
};

/** A design's colours. A theme or art this build doesn't know yet still draws, in the defaults. */
export function bannerTheme(design: BannerDesign): BannerTheme {
  return bannerThemes[design.theme as keyof typeof bannerThemes] ?? bannerThemes.forest;
}

/**
 * The drawing on a designed banner: a big disc with the main icon, two small
 * badges and a faint ring, laid out in a `size` square. It fills its parent
 * (which must clip), centred in the parent's right-hand `areaWidth`, or
 * pushed to the right edge when that area is narrower than the square.
 */
export function BannerArt({ design, size, areaWidth }: { design: BannerDesign; size: number; areaWidth: number }) {
  const theme = bannerTheme(design);
  const [main, first, second] = ARTS[design.art] ?? ARTS.shops;
  // Positions and sizes are fractions of the square.
  const at = (fraction: number) => fraction * size;
  const badgeBorder = { borderWidth: at(0.025), borderColor: theme.background };

  return (
    <View
      pointerEvents="none"
      style={[StyleSheet.absoluteFill, styles.anchor, { paddingRight: Math.max(0, (areaWidth - size) / 2) }]}>
      <View style={{ width: size, height: size }}>
        <View
          style={[
            styles.round,
            { left: at(0.36), top: at(-0.55), width: at(1.3), height: at(1.3) },
            { borderWidth: at(0.035), borderColor: theme.ring },
          ]}
        />
        <Disc left={at(0.16)} top={at(0.24)} diameter={at(0.92)} color={theme.disc}>
          <Icon name={main} size={at(0.4)} color={theme.discIcon} strokeWidth={sizes.iconStroke} />
        </Disc>
        <Disc left={at(0.26)} top={at(0.06)} diameter={at(0.3)} color={theme.bubble} style={badgeBorder}>
          <Icon name={first} size={at(0.15)} color={theme.bubbleIcon} strokeWidth={2} />
        </Disc>
        <Disc left={at(0.74)} top={at(0.04)} diameter={at(0.26)} color={theme.bubble} style={badgeBorder}>
          <Icon name={second} size={at(0.13)} color={theme.bubbleIcon} strokeWidth={2} />
        </Disc>
      </View>
    </View>
  );
}

function Disc({
  left,
  top,
  diameter,
  color,
  style,
  children,
}: {
  left: number;
  top: number;
  diameter: number;
  color: string;
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
}) {
  return (
    <View
      style={[styles.round, styles.centre, { left, top, width: diameter, height: diameter, backgroundColor: color }, style]}>
      {children}
    </View>
  );
}

/**
 * A designed banner where a picture would go (the banner screen): the theme's
 * colour with the drawing centred. Measured, so the static web render and the
 * first client render agree.
 */
export function BannerArtPanel({ design, style }: { design: BannerDesign; style?: StyleProp<ViewStyle> }) {
  const [width, setWidth] = useState(0);
  return (
    <View
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      style={[styles.panel, style, { backgroundColor: bannerTheme(design).background }]}>
      {width > 0 ? <BannerArt design={design} size={width / 2} areaWidth={width} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  anchor: {
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  round: {
    position: 'absolute',
    borderRadius: radii.full,
  },
  centre: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  panel: {
    overflow: 'hidden',
  },
});
