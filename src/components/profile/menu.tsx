import { Children, type ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { Icon, type IconName } from '@/components/ui/icon';
import { radii, space } from '@/constants/tokens';
import { makeStyles } from '@/theme/theme-provider';

/** A rounded card of rows with an optional bold title, as on the account screen. */
export function MenuCard({ title, children }: { title?: string; children: ReactNode }) {
  const styles = useStyles();
  return (
    <View style={styles.card}>
      {title ? (
        <AppText variant="cardTitle" accessibilityRole="header" style={styles.title}>
          {title}
        </AppText>
      ) : null}
      {Children.toArray(children).map((child, index) => (
        <View key={index} style={index > 0 || title ? styles.divided : null}>
          {child}
        </View>
      ))}
    </View>
  );
}

type MenuRowProps = {
  icon: IconName;
  label: string;
  onPress: () => void;
  trailing?: ReactNode;
};

/** One tappable row: icon, label, then a chevron (or `trailing`). */
export function MenuRow({ icon, label, onPress, trailing }: MenuRowProps) {
  const styles = useStyles();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      className="active:opacity-70"
      style={styles.row}>
      <Icon name={icon} size={22} color="text" />
      <AppText variant="body" style={styles.label}>
        {label}
      </AppText>
      {trailing ?? <Icon name="chevron-right" size={20} color="textMuted" />}
    </Pressable>
  );
}

type RadioRowProps = {
  icon: IconName;
  label: string;
  selected: boolean;
  onPress: () => void;
};

/** A row with a radio dot on the right, for choosing one of several options. */
export function RadioRow({ icon, label, selected, onPress }: RadioRowProps) {
  const styles = useStyles();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      accessibilityLabel={label}
      className="active:opacity-70"
      style={styles.row}>
      <Icon name={icon} size={22} color="text" />
      <AppText variant="body" style={styles.label}>
        {label}
      </AppText>
      <View style={[styles.radio, selected && styles.radioSelected]}>
        {selected ? <View style={styles.radioDot} /> : null}
      </View>
    </Pressable>
  );
}

/** A square shortcut under the avatar. */
export function QuickTile({ icon, label, onPress }: { icon: IconName; label: string; onPress: () => void }) {
  const styles = useStyles();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      className="active:opacity-70"
      style={styles.tile}>
      <Icon name={icon} size={30} color="brand" />
      <AppText variant="body" style={styles.tileLabel}>
        {label}
      </AppText>
    </Pressable>
  );
}

const useStyles = makeStyles((palette) =>
  StyleSheet.create({
    card: {
      borderRadius: radii.tile,
      backgroundColor: palette.surface,
      overflow: 'hidden',
    },
    title: {
      paddingHorizontal: space.lg,
      paddingTop: space.lg,
      paddingBottom: space.md,
    },
    divided: {
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: palette.divider,
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: space.md,
      minHeight: 56,
      paddingHorizontal: space.lg,
    },
    label: {
      flex: 1,
    },
    radio: {
      width: 22,
      height: 22,
      borderRadius: radii.full,
      borderWidth: 2,
      borderColor: palette.textMuted,
      alignItems: 'center',
      justifyContent: 'center',
    },
    radioSelected: {
      borderColor: palette.leaf,
    },
    radioDot: {
      width: 12,
      height: 12,
      borderRadius: radii.full,
      backgroundColor: palette.leaf,
    },
    tile: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      gap: space.sm,
      minHeight: 96,
      paddingHorizontal: space.sm,
      borderRadius: radii.tile,
      backgroundColor: palette.surface,
    },
    tileLabel: {
      textAlign: 'center',
    },
  })
);
