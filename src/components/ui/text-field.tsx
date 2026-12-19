import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native';

import { radii, sizes, space, typography } from '@/constants/tokens';

import { AppText } from './app-text';
import { makeStyles, useTheme } from '@/theme/theme-provider';

export function TextField({ label, prefix, error, ...rest }: TextInputProps & { label: string; prefix?: string; error?: string | null }) {
  const styles = useStyles();
  const { palette } = useTheme();
  return (
    <View style={styles.wrap}>
      <AppText variant="label" color="textMuted">
        {label}
      </AppText>
      <View style={[styles.row, error ? styles.rowError : null]}>
        {prefix ? (
          <AppText variant="body" color="textMuted">
            {prefix}
          </AppText>
        ) : null}
        <TextInput
          accessibilityLabel={label}
          placeholderTextColor={palette.textMuted}
          style={styles.input}
          autoCapitalize="none"
          autoCorrect={false}
          {...rest}
        />
      </View>
      {error ? (
        <AppText variant="caption" color="badge" accessibilityRole="alert">
          {error}
        </AppText>
      ) : null}
    </View>
  );
}

const useStyles = makeStyles((palette) => StyleSheet.create({
  wrap: { gap: space.xs },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: space.md,
    borderRadius: radii.search,
    borderWidth: 1,
    borderColor: palette.border,
    backgroundColor: palette.surface,
  },
  rowError: { borderColor: palette.badge },
  input: {
    ...typography.search,
    flex: 1,
    minHeight: sizes.touch,
    paddingHorizontal: space.md,
    color: palette.text,
  },
}));
