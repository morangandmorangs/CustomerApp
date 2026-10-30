import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/ui/app-text';
import { DotGrid } from '@/components/ui/dot-grid';
import { Icon, type IconName } from '@/components/ui/icon';
import { PrimaryButton } from '@/components/ui/primary-button';
import { Toast, useToast } from '@/components/ui/toast';
import { formatCurrency } from '@/config/app-config';
import { radii, space } from '@/constants/tokens';
import { gradient } from '@/lib/gradient';
import { useAppState } from '@/state/app-state';
import { makeStyles, useTheme } from '@/theme/theme-provider';

const features: { icon: IconName; title: string; body: string }[] = [
  { icon: 'zap', title: 'Single tap payments', body: 'Pay in one tap, without waiting for an OTP.' },
  { icon: 'shield-check', title: 'Zero failures', body: 'Payments that go through, so you never miss an order.' },
  { icon: 'rotate-ccw', title: 'Real-time refunds', body: 'No waiting for refunds. They land in your wallet instantly.' },
];

const BACK_BUTTON = 40;
const TILE = 112;

export default function WalletScreen() {
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  const { palette } = useTheme();
  const { walletBalance } = useAppState();
  const { message, show } = useToast();

  const goBack = () => (router.canGoBack() ? router.back() : router.replace('/'));

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + space.xl }]}>
        <View style={[styles.hero, { paddingTop: insets.top + BACK_BUTTON + space.xl }]}>
          <DotGrid />
          <View
            style={[
              styles.tile,
              gradient(`linear-gradient(135deg, ${palette.accent} 0%, ${palette.leaf} 100%)`),
            ]}>
            <Icon name="wallet" size={52} color="onBrand" strokeWidth={2} />
          </View>
          <View style={styles.titles}>
            <AppText variant="wordmark" color="leaf">
              Local Mart
            </AppText>
            <AppText variant="hero" accessibilityRole="header" style={styles.title}>
              Wallet
            </AppText>
          </View>
        </View>

        <View style={styles.body}>
          <View style={styles.balance}>
            <AppText variant="caption" color="textMuted">
              Wallet balance
            </AppText>
            <AppText variant="hero">{formatCurrency(walletBalance)}</AppText>
          </View>

          {features.map((feature) => (
            <View key={feature.title} style={styles.card}>
              <View style={styles.cardIcon}>
                <Icon name={feature.icon} size={30} color="leaf" />
              </View>
              <View style={styles.cardCopy}>
                <AppText variant="cardTitle">{feature.title}</AppText>
                <AppText variant="body" color="textMuted">
                  {feature.body}
                </AppText>
              </View>
            </View>
          ))}

          <PrimaryButton tone="leaf" label="Add Money" onPress={() => show('Adding money is coming soon')} />
        </View>
      </ScrollView>

      <Pressable
        onPress={goBack}
        accessibilityRole="button"
        accessibilityLabel="Back"
        className="active:opacity-70"
        style={[styles.back, { top: insets.top + space.sm }]}>
        <Icon name="arrow-left" size={22} color="text" />
      </Pressable>

      <Toast message={message} />
    </View>
  );
}

const useStyles = makeStyles((palette) =>
  StyleSheet.create({
    screen: { flex: 1, backgroundColor: palette.bg },
    content: { gap: space.xl },
    hero: { alignItems: 'center', gap: space.xl, paddingBottom: space.xl },
    tile: {
      width: TILE,
      height: TILE,
      borderRadius: radii.nav,
      backgroundColor: palette.leaf,
      alignItems: 'center',
      justifyContent: 'center',
      transform: [{ rotate: '-12deg' }],
    },
    titles: { alignItems: 'center', gap: space.xs },
    title: { fontSize: 44, lineHeight: 50, letterSpacing: 8, textTransform: 'uppercase' },
    body: { gap: space.md, paddingHorizontal: space.gutter },
    balance: {
      alignItems: 'center',
      gap: space.xs,
      paddingVertical: space.lg,
      borderRadius: radii.tile,
      backgroundColor: palette.surface,
    },
    card: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: space.lg,
      padding: space.lg,
      borderRadius: radii.tile,
      borderWidth: 1,
      borderColor: palette.border,
      backgroundColor: palette.surface,
    },
    cardIcon: {
      width: 64,
      height: 64,
      borderRadius: radii.search,
      backgroundColor: palette.brandTint,
      alignItems: 'center',
      justifyContent: 'center',
    },
    cardCopy: { flex: 1, gap: space.xs },
    back: {
      position: 'absolute',
      left: space.gutter,
      width: BACK_BUTTON,
      height: BACK_BUTTON,
      borderRadius: radii.full,
      backgroundColor: palette.surface,
      borderWidth: 1,
      borderColor: palette.border,
      alignItems: 'center',
      justifyContent: 'center',
    },
  })
);
