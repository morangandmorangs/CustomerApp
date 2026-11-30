import type { ReactNode } from 'react';
import { Platform, StyleSheet, View } from 'react-native';

import { useTheme } from '@/theme/theme-provider';

/** Widest the app gets on web; wider windows show it as a centred column. */
const MAX_WIDTH = 520;

/**
 * On web, keeps the mobile layout readable on desktop: a centred column with the
 * page background either side. On native it renders its children untouched.
 */
export function WebFrame({ children }: { children: ReactNode }) {
  const { palette } = useTheme();
  if (Platform.OS !== 'web') return <>{children}</>;

  return (
    <View style={[styles.page, { backgroundColor: palette.border }]}>
      <View style={[styles.column, { backgroundColor: palette.bg }]}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, alignItems: 'center' },
  column: { flex: 1, width: '100%', maxWidth: MAX_WIDTH, overflow: 'hidden' },
});
