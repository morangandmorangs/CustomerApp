import { Pressable, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';

import { Icon } from '@/components/ui/icon';
import { radii, sizes } from '@/constants/tokens';
import { makeStyles } from '@/theme/theme-provider';

/** White profile circle at the right end of the home search row. */
export function ProfileButton({ onPress, style }: { onPress: () => void; style?: StyleProp<ViewStyle> }) {
  const styles = useStyles();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel="Profile"
      hitSlop={(sizes.touch - sizes.profileButton) / 2}
      className="active:opacity-75"
      style={[styles.button, style]}>
      <Icon name="user" size={20} color="brand" />
    </Pressable>
  );
}

const useStyles = makeStyles((palette) => StyleSheet.create({
  button: {
    width: sizes.profileButton,
    height: sizes.profileButton,
    flexShrink: 0,
    minWidth: sizes.profileButton,
    minHeight: sizes.profileButton,
    borderRadius: radii.full,
    backgroundColor: palette.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
}));
