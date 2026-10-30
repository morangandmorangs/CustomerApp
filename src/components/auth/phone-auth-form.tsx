import { Link, router, Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ScreenScroll } from '@/components/catalog/screen-scroll';
import { AppText } from '@/components/ui/app-text';
import { DotGrid } from '@/components/ui/dot-grid';
import { Icon } from '@/components/ui/icon';
import { PrimaryButton } from '@/components/ui/primary-button';
import { TextField } from '@/components/ui/text-field';
import { isDevLoginEnabled, otpErrorMessage, phoneOtpAvailable, sendOtp, type OtpChallenge } from '@/lib/phone-auth';
import { useDevLogin, useFirebaseLogin, useUpdateProfile } from '@/api/customer';
import { errorMessage } from '@/api/errors';
import { radii, space } from '@/constants/tokens';
import { useAppDispatch } from '@/store/hooks';
import { setCredentials } from '@/store/slices/auth-slice';
import { makeStyles } from '@/theme/theme-provider';

/** Only in-app paths may be redirected to, so a crafted link can't send a signed-in user elsewhere. */
const safeRedirect = (value: string | undefined) => (value && value.startsWith('/') && !value.startsWith('//') ? value : '/');

/**
 * One form for both screens. With a text-message code, signing in and signing up are the same step (the
 * server creates the account the first time a number is verified); sign-up also asks for a name.
 */
export function PhoneAuthForm({ mode }: { mode: 'signup' | 'signin' }) {
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  const { redirect } = useLocalSearchParams<{ redirect?: string }>();
  const dispatch = useAppDispatch();
  const firebaseLogin = useFirebaseLogin();
  const updateProfile = useUpdateProfile();
  const devLogin = useDevLogin();
  const devLoading = devLogin.isPending;
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [challenge, setChallenge] = useState<OtpChallenge | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const signingUp = mode === 'signup';
  const phoneValid = /^\+?\d{10,15}$/.test(phone.trim());
  const detailsValid = phoneValid && (!signingUp || name.trim() !== '');
  const otherHref = { pathname: signingUp ? '/sign-in' : '/sign-up', params: redirect ? { redirect } : {} } as const;

  async function requestCode() {
    setError(null);
    setBusy(true);
    try {
      setChallenge(await sendOtp(phone.trim()));
      setCode('');
    } catch (e) {
      setError(otpErrorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  async function verifyCode() {
    if (!challenge) return;
    setError(null);
    setBusy(true);
    try {
      const idToken = await challenge.confirm(code);
      const res = await firebaseLogin.mutateAsync({ idToken });
      dispatch(
        setCredentials({
          token: res.token,
          customer: { id: res.id, name: res.name, phoneNumber: res.phoneNumber, area: res.area },
        }),
      );
      // A new account has no name yet. Failing to save it must not undo a sign-in that worked.
      if (signingUp && name.trim() && !res.name) {
        await updateProfile.mutateAsync({ name: name.trim() }).catch(() => undefined);
      }
      router.replace(safeRedirect(redirect) as never);
    } catch (e) {
      // The server rejects with an ApiError, Firebase with an Error that has an `auth/...` code.
      const fromFirebase = typeof e === 'object' && e !== null && 'code' in e && String((e as { code: unknown }).code).startsWith('auth/');
      setError(fromFirebase ? otpErrorMessage(e) : errorMessage(e, 'Could not sign in. Try again.'));
    } finally {
      setBusy(false);
    }
  }

  async function submitDev() {
    setError(null);
    try {
      const res = await devLogin.mutateAsync({ phoneNumber: phone.trim(), intent: mode, name: signingUp ? name.trim() : undefined });
      dispatch(
        setCredentials({
          token: res.token,
          customer: { id: res.id, name: res.name, phoneNumber: res.phoneNumber, area: res.area },
        }),
      );
      router.replace(safeRedirect(redirect) as never);
    } catch (e) {
      setError(errorMessage(e, signingUp ? 'Could not sign up. Try again.' : 'Could not sign in. Try again.'));
    }
  }

  const intro = challenge
    ? `Enter the 6-digit code we texted to ${phone.trim()}.`
    : signingUp
      ? 'Sign up with your phone number to order and track deliveries.'
      : 'Use your phone number to order and track deliveries.';

  return (
    <View style={styles.screen}>
      <Stack.Screen options={{ headerShown: false }} />
      <View pointerEvents="none" style={styles.dots}>
        <DotGrid />
      </View>
      <View style={[styles.header, { paddingTop: insets.top + space.sm }]}>
        <Pressable
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
          accessibilityRole="button"
          accessibilityLabel="Back"
          className="active:opacity-70"
          style={styles.back}>
          <Icon name="arrow-left" size={22} color="text" />
        </Pressable>
        <AppText variant="wordmark" color="leaf">
          Local Mart
        </AppText>
        <AppText variant="hero" accessibilityRole="header">
          {signingUp ? 'Create your account' : 'Sign in'}
        </AppText>
        <AppText variant="body" color="textMuted">
          {intro}
        </AppText>
      </View>
      <ScreenScroll transparent>
        {challenge ? (
          <TextField label="Text message code" value={code} onChangeText={setCode} keyboardType="number-pad" autoComplete="sms-otp" maxLength={6} />
        ) : (
          <>
            {signingUp ? <TextField label="Your name" value={name} onChangeText={setName} autoCapitalize="words" autoComplete="name" /> : null}
            <TextField
              label="Phone number"
              value={phone}
              onChangeText={setPhone}
              keyboardType="phone-pad"
              autoComplete="tel"
              placeholder="+91 98765 43210"
            />
          </>
        )}

        {error ? (
          <AppText variant="caption" color="badge" accessibilityRole="alert">
            {error}
          </AppText>
        ) : null}

        {phoneOtpAvailable ? (
          challenge ? (
            <>
              <PrimaryButton tone="leaf" label="Verify and continue" onPress={verifyCode} loading={busy} disabled={code.trim().length !== 6} />
              <PrimaryButton
                tone="leaf"
                label="Use a different number"
                onPress={() => {
                  setChallenge(null);
                  setError(null);
                }}
                disabled={busy}
              />
            </>
          ) : (
            <>
              <PrimaryButton tone="leaf" label="Send code" onPress={requestCode} loading={busy} disabled={!detailsValid} />
              <AppText variant="caption" color="textMuted">
                We will text you a code. Message and data rates may apply.
              </AppText>
            </>
          )
        ) : (
          <AppText variant="body" color="textMuted">
            Phone sign-in isn&apos;t set up for this build yet. Add the Firebase web settings to .env.
          </AppText>
        )}

        {isDevLoginEnabled && !challenge ? (
          <>
            <PrimaryButton
              tone="leaf"
              label={signingUp ? 'Sign up (development)' : 'Continue (development sign-in)'}
              onPress={submitDev}
              loading={devLoading}
              disabled={!detailsValid}
            />
            <AppText variant="caption" color="textMuted">
              Development build: this skips the text-message code. It only works against a local backend with
              ALLOW_DEV_LOGIN=true.
            </AppText>
          </>
        ) : null}

        <Link href={otherHref as never} replace>
          <AppText variant="body" color="leaf">
            {signingUp ? 'Already have an account? Sign in' : 'New here? Create an account'}
          </AppText>
        </Link>
      </ScreenScroll>
    </View>
  );
}

const useStyles = makeStyles((palette) =>
  StyleSheet.create({
    screen: { flex: 1, backgroundColor: palette.bg },
    // The dots cover the top 20% of the screen; the rest is the plain themed background.
    dots: { position: 'absolute', top: 0, left: 0, right: 0, height: '20%' },
    header: {
      gap: space.sm,
      paddingHorizontal: space.gutter,
      paddingBottom: space.md,
    },
    back: {
      width: 40,
      height: 40,
      marginBottom: space.sm,
      borderRadius: radii.full,
      backgroundColor: palette.surface,
      borderWidth: 1,
      borderColor: palette.border,
      alignItems: 'center',
      justifyContent: 'center',
    },
  })
);
