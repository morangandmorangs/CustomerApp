import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { Icon, type IconName } from '@/components/ui/icon';
import { radii, sizes, space } from '@/constants/tokens';
import { makeStyles } from '@/theme/theme-provider';

type ComingSoonProps = {
  icon: IconName;
  /** The service's name, e.g. "Local Ride". */
  name: string;
  blurb?: string;
  onBack: () => void;
};

/** What a header chip for a service that isn't ready yet shows: what it will be, and a way back to shopping. */
export function ComingSoon({ icon, name, blurb, onBack }: ComingSoonProps) {
  const styles = useStyles();
  return (
    <View style={styles.card}>
      <View style={styles.iconCircle}>
        <Icon name={icon} size={32} color="brand" />
      </View>
      <View style={styles.tag}>
        <AppText variant="pill" color="accentInk">
          COMING SOON
        </AppText>
      </View>
      <AppText variant="h2" accessibilityRole="header" style={styles.center}>
        {name} is on its way
      </AppText>
      {blurb ? (
        <AppText variant="body" color="textMuted" style={styles.center}>
          {blurb}
        </AppText>
      ) : null}
      <Pressable onPress={onBack} accessibilityRole="button" className="active:opacity-80" style={styles.back}>
        <AppText variant="button" color="onBrand">
          Back to shopping
        </AppText>
      </Pressable>
    </View>
  );
}

const useStyles = makeStyles((palette) =>
  StyleSheet.create({
    card: {
      alignItems: 'center',
      gap: space.md,
      paddingVertical: space.section + space.sm,
      paddingHorizontal: space.xl,
      borderRadius: radii.card,
      borderWidth: 1,
      borderColor: palette.border,
      backgroundColor: palette.surface,
    },
    iconCircle: {
      width: 72,
      height: 72,
      borderRadius: radii.full,
      backgroundColor: palette.brandTint,
      alignItems: 'center',
      justifyContent: 'center',
    },
    tag: {
      paddingHorizontal: space.md,
      paddingVertical: space.xs,
      borderRadius: radii.full,
      backgroundColor: palette.accent,
    },
    center: { textAlign: 'center' },
    back: {
      minHeight: sizes.touch,
      marginTop: space.xs,
      paddingHorizontal: space.xl,
      borderRadius: radii.full,
      backgroundColor: palette.brand,
      justifyContent: 'center',
    },
  }),
);
