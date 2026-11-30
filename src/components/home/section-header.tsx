import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { Icon } from '@/components/ui/icon';
import { Skeleton } from '@/components/ui/skeleton';
import { radii, sizes, space } from '@/constants/tokens';
import { makeStyles } from '@/theme/theme-provider';

type SectionHeaderProps = {
  title: string;
  /** One line under the title, lined up with its text rather than the bar. */
  subtitle?: string;
  onSeeAll?: () => void;
};

export function SectionHeader({ title, subtitle, onSeeAll }: SectionHeaderProps) {
  const styles = useStyles();
  return (
    <View style={styles.wrap}>
      <View style={styles.row}>
        <View style={styles.titleRow}>
          <View style={styles.bar} />
          <AppText variant="h2" accessibilityRole="header" style={styles.title}>
            {title}
          </AppText>
        </View>
        {onSeeAll ? (
          <Pressable
            onPress={onSeeAll}
            accessibilityRole="link"
            accessibilityLabel={`View all ${title}`}
            className="active:opacity-60"
            style={styles.seeAll}>
            <AppText variant="link" color="brand">
              View All
            </AppText>
            <Icon name="arrow-right" size={18} color="brand" />
          </Pressable>
        ) : null}
      </View>
      {subtitle ? (
        <AppText variant="caption" color="textMuted" style={styles.subtitle}>
          {subtitle}
        </AppText>
      ) : null}
    </View>
  );
}

export function SectionHeaderSkeleton() {
  const styles = useStyles();
  return (
    <View style={styles.row}>
      <Skeleton width={160} height={20} />
    </View>
  );
}

const useStyles = makeStyles((palette) => StyleSheet.create({
  wrap: {
    gap: space.xxs,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: sizes.touch,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    flexShrink: 1,
  },
  bar: {
    width: sizes.sectionBarWidth,
    height: sizes.sectionBarHeight,
    borderRadius: radii.full,
    backgroundColor: palette.brand,
  },
  title: {
    flexShrink: 1,
  },
  subtitle: {
    marginTop: -space.sm,
    paddingLeft: sizes.sectionBarWidth + space.sm,
  },
  seeAll: {
    minHeight: sizes.touch,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.xs,
    paddingLeft: space.md,
  },
}));
