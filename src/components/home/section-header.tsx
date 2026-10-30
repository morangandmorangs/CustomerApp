import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { Skeleton } from '@/components/ui/skeleton';
import { radii, sizes, space } from '@/constants/tokens';
import { makeStyles } from '@/theme/theme-provider';

type SectionHeaderProps = {
  title: string;
  onSeeAll?: () => void;
};

export function SectionHeader({ title, onSeeAll }: SectionHeaderProps) {
  const styles = useStyles();
  return (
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
          accessibilityLabel={`See all ${title}`}
          className="active:opacity-60"
          style={styles.seeAll}>
          <AppText variant="link" color="brand">
            See all
          </AppText>
        </Pressable>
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
    backgroundColor: palette.leaf,
  },
  title: {
    flexShrink: 1,
  },
  seeAll: {
    minHeight: sizes.touch,
    paddingLeft: 12,
    justifyContent: 'center',
  },
}));
