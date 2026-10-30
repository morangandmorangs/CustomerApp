import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { Icon } from '@/components/ui/icon';
import { formatCurrency } from '@/config/app-config';
import { radii, sizes, space } from '@/constants/tokens';
import type { SavedAddress } from '@/state/app-state';
import { makeStyles } from '@/theme/theme-provider';

type HeaderProps = {
  address: SavedAddress;
  walletBalance: number;
  onLocationPress: () => void;
  onWalletPress: () => void;
  onNotificationsPress: () => void;
};

/** Top row of the brand header: wordmark over the location console, wallet + notifications. */
export function Header({
  address,
  walletBalance,
  onLocationPress,
  onWalletPress,
  onNotificationsPress,
}: HeaderProps) {
  const styles = useStyles();
  const addressText = `${address.label} · ${address.line}`;
  const balance = formatCurrency(walletBalance);

  return (
    <View style={styles.row}>
      <View style={styles.titleColumn}>
        <AppText variant="wordmark" color="onBrand" accessibilityRole="header">
          Local Mart
        </AppText>
        <Pressable
          onPress={onLocationPress}
          accessibilityRole="button"
          accessibilityLabel={`Delivery location: ${addressText}`}
          accessibilityHint="Opens address picker"
          className="active:opacity-75"
          style={styles.location}>
          <Icon name="map-pin" size={18} color="onBrand" />
          <AppText variant="body" color="onBrand" numberOfLines={1} style={styles.locationText}>
            {addressText}
          </AppText>
          <Icon name="chevron-down" size={18} color="onBrand" />
        </Pressable>
      </View>

      <View style={styles.actions}>
        <Pressable
          onPress={onWalletPress}
          accessibilityRole="button"
          accessibilityLabel={`Wallet, balance ${balance}`}
          className="active:opacity-75"
          style={styles.roundButton}>
          <Icon name="wallet" size={22} color="onBrand" />
          <View style={styles.balancePill}>
            <AppText variant="pill" color="onBrand" numberOfLines={1}>
              {balance}
            </AppText>
          </View>
        </Pressable>
        <Pressable
          onPress={onNotificationsPress}
          accessibilityRole="button"
          accessibilityLabel="Notifications"
          className="active:opacity-75"
          style={styles.roundButton}>
          <Icon name="bell" size={22} color="onBrand" />
        </Pressable>
      </View>
    </View>
  );
}

const useStyles = makeStyles((palette) => StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
  },
  titleColumn: {
    flex: 1,
    minWidth: 0,
    gap: space.xs,
  },
  location: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    maxWidth: '100%',
    minHeight: sizes.touch,
    gap: space.xs + 2,
  },
  locationText: {
    flexShrink: 1,
  },
  actions: {
    flexDirection: 'row',
    flexShrink: 0,
    gap: space.sm + 2,
  },
  roundButton: {
    width: sizes.headerButton,
    height: sizes.headerButton,
    flexShrink: 0,
    borderRadius: radii.full,
    backgroundColor: palette.onBrandOverlay,
    borderWidth: 1.5,
    borderColor: palette.onBrandOverlayBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  balancePill: {
    position: 'absolute',
    bottom: -9,
    alignSelf: 'center',
    minWidth: 28,
    paddingHorizontal: space.sm - 2,
    paddingVertical: space.xxs,
    borderRadius: radii.full,
    backgroundColor: palette.inkDark,
    alignItems: 'center',
  },
}));
