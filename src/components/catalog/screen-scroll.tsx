import type { ReactNode } from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useFloatingBottomInset, useHideBarsOnScroll } from '@/components/navigation/floating-bottom-area';
import { space } from '@/constants/tokens';
import { makeStyles } from '@/theme/theme-provider';

/** Standard scroll container for catalog screens: gutter, gap and the floating-bar bottom inset. */
export function ScreenScroll({
  children,
  insetTop = false,
  transparent = false,
  bottomSpace = 0,
}: {
  children: ReactNode;
  insetTop?: boolean;
  /** Room to keep below the content for a bar floating over the screen, such as `CartBar`. */
  bottomSpace?: number;
  /** Draw no background, so something behind the screen (the sign-in dots) shows through. */
  transparent?: boolean;
}) {
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  const bottomInset = useFloatingBottomInset();
  const onScroll = useHideBarsOnScroll();
  return (
    <ScrollView
      style={[styles.screen, transparent && styles.transparent]}
      onScroll={onScroll}
      scrollEventThrottle={16}
      contentContainerStyle={[
        styles.content,
        { paddingTop: (insetTop ? insets.top : 0) + space.lg, paddingBottom: Math.max(bottomInset, bottomSpace, insets.bottom + space.lg) },
      ]}>
      {children}
    </ScrollView>
  );
}

const useStyles = makeStyles((palette) => StyleSheet.create({
  screen: { flex: 1, backgroundColor: palette.bg },
  transparent: { backgroundColor: 'transparent' },
  content: { paddingHorizontal: space.gutter, gap: space.md },
}));
