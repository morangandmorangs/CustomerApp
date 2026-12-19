import Constants from 'expo-constants';
import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, Platform, Pressable, ScrollView, Share, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { StatusBar } from 'expo-status-bar';

import { useDeleteAccount } from '@/api/customer';
import { errorMessage } from '@/api/errors';
import { queryClient } from '@/api/query-client';
import { CenteredRings } from '@/components/home/header-rings';
import { MenuCard, MenuRow, QuickTile, RadioRow } from '@/components/profile/menu';
import { AppText } from '@/components/ui/app-text';
import { Icon, type IconName } from '@/components/ui/icon';
import { PrimaryButton } from '@/components/ui/primary-button';
import { Toast, useToast } from '@/components/ui/toast';
import { headerGradient, radii, space } from '@/constants/tokens';
import { gradient } from '@/lib/gradient';
import { sendTestAlert, unregisterDevice } from '@/lib/push';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { logout, selectCurrentCustomer } from '@/store/slices/auth-slice';
import { makeStyles, useTheme, type ThemeMode } from '@/theme/theme-provider';

const themeOptions: { mode: ThemeMode; label: string; icon: IconName }[] = [
  { mode: 'light', label: 'Light Theme', icon: 'sun' },
  { mode: 'dark', label: 'Dark Theme', icon: 'moon' },
  { mode: 'system', label: 'System Theme', icon: 'smartphone' },
];

const BACK_BUTTON = 40;
const AVATAR = 88;

export default function ProfileScreen() {
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  const { mode, setMode } = useTheme();
  const dispatch = useAppDispatch();
  const customer = useAppSelector(selectCurrentCustomer);
  const [appearanceOpen, setAppearanceOpen] = useState(true);
  const { message: toast, show: showToast } = useToast();

  const soon = (label: string) => () => showToast(`${label} is coming soon`);
  const goBack = () => (router.canGoBack() ? router.back() : router.replace('/'));

  async function signOut() {
    // First, while still signed in: stop this customer's alerts reaching this phone.
    await unregisterDevice();
    // The store's sign-out listener also clears the query cache; do it here too so it is immediate.
    dispatch(logout());
    queryClient.clear();
  }

  const deleteAccount = useDeleteAccount();
  const [testing, setTesting] = useState(false);

  async function testAlerts() {
    setTesting(true);
    try {
      showToast(await sendTestAlert());
    } catch (error) {
      showToast(errorMessage(error, 'Could not send a test alert. Try again.'));
    } finally {
      setTesting(false);
    }
  }

  function confirmDelete() {
    const title = 'Delete your account?';
    const body =
      'Your profile, addresses and sign-in are deleted for good. Past orders are kept for our records without your address. This cannot be undone.';
    const run = () =>
      deleteAccount.mutate(undefined, {
        onSuccess: signOut,
        onError: (error) => showToast(errorMessage(error, 'Could not delete your account. Try again.')),
      });

    // Alert.alert is a no-op on web, so ask with the browser's own dialog there.
    if (Platform.OS === 'web') {
      if (window.confirm(`${title}\n\n${body}`)) run();
      return;
    }
    Alert.alert(title, body, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: run },
    ]);
  }

  function shareApp() {
    Share.share({ message: 'Shop local, get it delivered. Get the Local Mart app.' }).catch(() => {});
  }

  return (
    <View style={styles.screen}>
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + space.xl }]}>
        <View style={[styles.header, gradient(headerGradient), { paddingTop: insets.top + BACK_BUTTON + space.lg }]}>
          <View style={styles.avatarWrap}>
            <CenteredRings outer={AVATAR * 1.4} />
            <View style={styles.avatar}>
              <Icon name="user" size={44} color="brand" />
            </View>
          </View>
          <View style={styles.identity}>
            <AppText variant="h2" color="onBrand" accessibilityRole="header">
              {customer ? customer.name || 'Your account' : 'Welcome'}
            </AppText>
            <AppText variant="caption" color="onBrandMuted">
              {customer ? customer.phoneNumber : 'Sign in to see your orders and addresses'}
            </AppText>
          </View>
          {customer ? null : (
            <View style={styles.signIn}>
              <PrimaryButton variant="outline" label="Sign in" onPress={() => router.push('/sign-in?redirect=/profile')} />
            </View>
          )}
        </View>

        <View style={styles.sections}>
          {customer ? (
            <View style={styles.tiles}>
              <QuickTile icon="shopping-basket" label="Your orders" onPress={() => router.push('/order-again')} />
              <QuickTile icon="wallet" label="Local Mart Wallet" onPress={() => router.push('/wallet')} />
              <QuickTile icon="headset" label="Need help?" onPress={soon('Help')} />
            </View>
          ) : null}

          <MenuCard>
            <MenuRow
              icon="moon"
              label="Appearance"
              onPress={() => setAppearanceOpen((open) => !open)}
              trailing={<Icon name={appearanceOpen ? 'chevron-up' : 'chevron-down'} size={20} color="textMuted" />}
            />
            {appearanceOpen
              ? themeOptions.map((option) => (
                  <RadioRow
                    key={option.mode}
                    icon={option.icon}
                    label={option.label}
                    selected={mode === option.mode}
                    onPress={() => setMode(option.mode)}
                  />
                ))
              : null}
          </MenuCard>

          {customer ? (
            <>
              <MenuCard title="Your information">
                <MenuRow icon="user-pen" label="Edit profile" onPress={() => router.push('/profile/edit')} />
                <MenuRow icon="book-open" label="Address book" onPress={() => router.push('/address')} />
                <MenuRow icon="heart" label="Favourite shops" onPress={() => router.push('/shops' as never)} />
              </MenuCard>

              <MenuCard title="Payment and coupons">
                <MenuRow icon="credit-card" label="Payment settings" onPress={soon('Payment settings')} />
                <MenuRow icon="wallet" label="Local Mart Wallet" onPress={() => router.push('/wallet')} />
              </MenuCard>
            </>
          ) : null}

          <MenuCard title="Other Information">
            <MenuRow icon="share-2" label="Share the app" onPress={shareApp} />
            <MenuRow icon="info" label="About us" onPress={soon('About us')} />
            <MenuRow icon="store" label="Sell on Local Mart" onPress={soon('Selling')} />
            <MenuRow icon="lock" label="Account privacy" onPress={soon('Account privacy')} />
            <MenuRow icon="bell" label="Notification preferences" onPress={() => router.push('/notifications')} />
            {customer ? (
              <MenuRow
                icon="bell"
                label={testing ? 'Sending a test alert…' : 'Send a test alert'}
                onPress={testing ? () => {} : () => void testAlerts()}
              />
            ) : null}
          </MenuCard>

          {customer ? (
            <MenuCard>
              <MenuRow icon="log-out" label="Log out" onPress={signOut} />
              <MenuRow
                icon="trash-2"
                label={deleteAccount.isPending ? 'Deleting account…' : 'Delete account'}
                onPress={deleteAccount.isPending ? () => {} : confirmDelete}
              />
            </MenuCard>
          ) : null}
        </View>

        <View style={styles.footer}>
          <AppText variant="wordmark" color="textMuted">
            Local Mart
          </AppText>
          <AppText variant="caption" color="textMuted">
            v{Constants.expoConfig?.version ?? '1.0.0'}
          </AppText>
        </View>
      </ScrollView>

      <Pressable
        onPress={goBack}
        accessibilityRole="button"
        accessibilityLabel="Back"
        className="active:opacity-70"
        style={[styles.back, { top: insets.top + space.sm }]}>
        <Icon name="arrow-left" size={22} color="onBrand" />
      </Pressable>

      <Toast message={toast} />
    </View>
  );
}

const useStyles = makeStyles((palette) =>
  StyleSheet.create({
    screen: { flex: 1, backgroundColor: palette.bg },
    content: { gap: space.lg },
    header: {
      alignItems: 'center',
      gap: space.md,
      paddingHorizontal: space.gutter,
      paddingBottom: space.xl,
      borderBottomLeftRadius: radii.nav,
      borderBottomRightRadius: radii.nav,
      overflow: 'hidden',
    },
    avatarWrap: {
      width: AVATAR,
      height: AVATAR,
      alignItems: 'center',
      justifyContent: 'center',
      // Room for the rings that spill past the avatar.
      marginVertical: AVATAR * 0.4,
    },
    avatar: {
      width: AVATAR,
      height: AVATAR,
      borderRadius: radii.full,
      backgroundColor: palette.surface,
      alignItems: 'center',
      justifyContent: 'center',
    },
    identity: { alignItems: 'center', gap: space.xs },
    signIn: { alignSelf: 'stretch' },
    sections: { gap: space.md, paddingHorizontal: space.gutter },
    tiles: { flexDirection: 'row', gap: space.sm },
    footer: { alignItems: 'center', gap: space.xs, paddingVertical: space.lg },
    back: {
      position: 'absolute',
      left: space.gutter,
      width: BACK_BUTTON,
      height: BACK_BUTTON,
      borderRadius: radii.full,
      backgroundColor: palette.onBrandOverlay,
      borderWidth: 1.5,
      borderColor: palette.onBrandOverlayBorder,
      alignItems: 'center',
      justifyContent: 'center',
    },
  })
);
