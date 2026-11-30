import type { ComponentProps } from 'react';
import { TabTrigger, type TabTriggerSlotProps } from 'expo-router/ui';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { Icon, type IconName } from '@/components/ui/icon';
import { headerGradient, palette, radii, shadows, sizes, space } from '@/constants/tokens';
import { gradient } from '@/lib/gradient';
import { makeStyles } from '@/theme/theme-provider';

/** Tab routes; names must match the hidden <TabList> in src/app/(tabs)/_layout.tsx. */
export const navTabs = [
  { name: 'home', href: '/', label: 'Home', icon: 'house' },
  { name: 'order-again', href: '/order-again', label: 'Order Again', icon: 'rotate-ccw' },
  { name: 'categories', href: '/categories', label: 'Categories', icon: 'layout-grid' },
  { name: 'cart', href: '/cart', label: 'Cart', icon: 'shopping-cart' },
] as const satisfies readonly { name: string; href: string; label: string; icon: IconName }[];

type BottomNavProps = {
  cartCount: number;
};

export function BottomNav({ cartCount }: BottomNavProps) {
  const styles = useStyles();
  return (
    <View style={styles.nav} accessibilityRole="tablist">
      {navTabs.map((tab) => (
        <TabTrigger key={tab.name} name={tab.name} asChild>
          <NavItem
            label={tab.label}
            icon={tab.icon}
            badgeCount={tab.name === 'cart' ? cartCount : 0}
          />
        </TabTrigger>
      ))}
    </View>
  );
}

type NavItemProps = TabTriggerSlotProps & {
  label: string;
  icon: IconName;
  badgeCount: number;
};

function NavItem({ label, icon, badgeCount, isFocused, ...pressableProps }: NavItemProps) {
  const styles = useStyles();
  const color = isFocused ? 'onBrand' : 'textNav';
  const a11yLabel = badgeCount > 0 ? `${label}, ${badgeCount} items` : label;

  return (
    <Pressable
      // expo-router types its ref as the old `View` class instance, which React Native 0.88 no longer matches.
      {...(pressableProps as ComponentProps<typeof Pressable>)}
      accessibilityRole="tab"
      accessibilityState={{ selected: isFocused }}
      accessibilityLabel={a11yLabel}
      className="active:opacity-70"
      style={[styles.item, isFocused && activeBackdrop]}>
      <View>
        <Icon name={icon} size={sizes.navIcon} color={color} />
        {badgeCount > 0 ? (
          <View style={styles.badge}>
            <AppText variant="badge" color="onBrand">
              {badgeCount > 99 ? '99+' : badgeCount}
            </AppText>
          </View>
        ) : null}
      </View>
      <AppText variant={isFocused ? 'labelActive' : 'label'} color={color} numberOfLines={1}>
        {label}
      </AppText>
    </Pressable>
  );
}

/** The active tab's pill: the header's green, so the two ends of the screen match (`leaf` is the same in both themes). */
const activeBackdrop = [{ backgroundColor: palette.leaf }, gradient(headerGradient)];

const useStyles = makeStyles((palette) => StyleSheet.create({
  nav: {
    flexDirection: 'row',
    padding: space.xs + 2,
    gap: space.xs,
    borderRadius: radii.nav,
    backgroundColor: palette.surface,
    boxShadow: shadows.floating,
  },
  item: {
    flex: 1,
    minHeight: 56,
    borderRadius: radii.navItem,
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.xxs + 1,
    paddingVertical: space.sm - 2,
  },
  // Green, with a ring of the bar's white so it still shows on the active tab's green pill.
  badge: {
    position: 'absolute',
    top: -7,
    right: -12,
    minWidth: 20,
    height: 20,
    paddingHorizontal: space.xs,
    borderRadius: radii.full,
    borderWidth: 2,
    borderColor: palette.surface,
    backgroundColor: palette.brand,
    alignItems: 'center',
    justifyContent: 'center',
  },
}));
