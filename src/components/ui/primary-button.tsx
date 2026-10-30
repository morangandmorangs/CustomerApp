import { ActivityIndicator, Pressable, StyleSheet } from 'react-native';

import { radii } from '@/constants/tokens';

import { AppText } from './app-text';
import { makeStyles, useTheme } from '@/theme/theme-provider';

export function PrimaryButton({
  label,
  onPress,
  loading = false,
  disabled = false,
  variant = 'solid',
  tone = 'brand',
}: {
  label: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  variant?: 'solid' | 'outline';
  /** `leaf` is the lighter grass green of the home header, for a solid button. */
  tone?: 'brand' | 'leaf';
}) {
  const styles = useStyles();
  const { palette } = useTheme();
  const inactive = disabled || loading;
  const solid = variant === 'solid';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: inactive, busy: loading }}
      disabled={inactive}
      onPress={onPress}
      className="active:opacity-85"
      style={[styles.base, solid ? (tone === 'leaf' ? styles.solidLeaf : styles.solid) : styles.outline, inactive && { opacity: 0.5 }]}>
      {loading ? (
        <ActivityIndicator color={solid ? palette.onBrand : palette.brand} />
      ) : (
        <AppText variant="button" color={solid ? 'onBrand' : 'brand'}>
          {label}
        </AppText>
      )}
    </Pressable>
  );
}

const useStyles = makeStyles((palette) => StyleSheet.create({
  base: { minHeight: 52, borderRadius: radii.search, alignItems: 'center', justifyContent: 'center', borderWidth: 1 },
  solid: { backgroundColor: palette.brand, borderColor: palette.brand },
  solidLeaf: { backgroundColor: palette.leaf, borderColor: palette.leaf },
  outline: { backgroundColor: palette.surface, borderColor: palette.border },
}));
