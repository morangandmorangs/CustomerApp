import { StyleSheet, View } from 'react-native';

import { headerRingLayers } from '@/constants/tokens';

type HeaderRingsProps = {
  /** The piece's distance below the top of the screen when the page isn't scrolled. */
  top: number;
  /** The biggest circle's radius. */
  outer: number;
};

/**
 * The header's see-through circles, spreading from the screen's top-right corner.
 * Real circle views rather than gradients, so they stay round at any piece height.
 * Each header piece draws its own slice: the centre sits `top` above the piece.
 */
export function HeaderRings({ top, outer }: HeaderRingsProps) {
  if (top >= outer) return null;

  return (
    <View pointerEvents="none" style={styles.clip}>
      {headerRingLayers.map(({ scale, alpha }) => {
        const radius = outer * scale;
        return (
          <View
            key={scale}
            style={{
              position: 'absolute',
              width: radius * 2,
              height: radius * 2,
              borderRadius: radius,
              right: -radius,
              top: -top - radius,
              backgroundColor: `rgba(255,255,255,${alpha})`,
            }}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  clip: {
    ...StyleSheet.absoluteFill,
    overflow: 'hidden',
  },
  center: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

/**
 * The same circles centred on their parent, for a round thing that sits on the header (the
 * profile avatar). The parent must be a View the size of that thing; the rings spill past it.
 */
export function CenteredRings({ outer }: { outer: number }) {
  return (
    <View pointerEvents="none" style={styles.center}>
      {headerRingLayers.map(({ scale, alpha }) => {
        const radius = outer * scale;
        return (
          <View
            key={scale}
            style={{
              position: 'absolute',
              width: radius * 2,
              height: radius * 2,
              borderRadius: radius,
              backgroundColor: `rgba(255,255,255,${alpha})`,
            }}
          />
        );
      })}
    </View>
  );
}
