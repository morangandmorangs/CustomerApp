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
import { otpErrorMessage, phoneOtpAvailable, sendOtp, type OtpChallenge } from '@/lib/phone-auth';
import { useNow } from '@/hooks/use-now';
import { useFirebaseLogin, useUpdateProfile } from '@/api/customer';
import { errorMessage } from '@/api/errors';
import { radii, space } from '@/constants/tokens';
import { useAppDispatch } from '@/store/hooks';
import { setCredentials } from '@/store/slices/auth-slice';
import { makeStyles } from '@/theme/theme-provider';

/** How long after a code is sent before another can be asked for. */
const RESEND_AFTER_MS = 30_000;

/** 27 → "0:27". */
const formatWait = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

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
  const [name, setName] = useState('');
  // India first: the +91 is fixed beside the field, so the shopper types only the 10 digits.
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [challenge, setChallenge] = useState<OtpChallenge | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // When the last code went out, so "Resend OTP" waits a while (Firebase also limits how often it texts).
  const [sentAt, setSentAt] = useState(0);
  const [resent, setResent] = useState(false);
  const now = useNow(1000);
  const resendIn = Math.max(0, Math.ceil((sentAt + RESEND_AFTER_MS - now) / 1000));

  const signingUp = mode === 'signup';
  const phoneValid = /^[6-9]\d{9}$/.test(phone);
  // Only complain once the shopper has typed something wrong, not while they are still typing.
  const phoneHint =
    phone.length === 0
      ? null
      : !/^[6-9]/.test(phone)
        ? 'An Indian mobile number starts with 6, 7, 8 or 9.'
        : phone.length < 10
          ? `Enter all 10 digits (${phone.length}/10).`
          : null;
  const detailsValid = phoneValid && (!signingUp || name.trim() !== '');
  const otherHref = { pathname: signingUp ? '/sign-in' : '/sign-up', params: redirect ? { redirect } : {} } as const;

  async function requestCode() {
    const resending = challenge !== null;
    setError(null);
    setResent(false);
    setBusy(true);
    try {
      setChallenge(await sendOtp(`+91${phone}`));
      setCode('');
      setSentAt(Date.now());
      setResent(resending);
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

  const intro = challenge
    ? `Enter the 6-digit OTP sent to +91 ${phone}.`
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
          {challenge ? 'SMS verification' : signingUp ? 'Create your account' : 'Sign in'}
        </AppText>
        <AppText variant="body" color="textMuted">
          {intro}
        </AppText>
      </View>
      <ScreenScroll transparent>
        {challenge ? (
          <TextField
            label="One-time password (OTP)"
            value={code}
            onChangeText={(text) => setCode(text.replace(/\D/g, '').slice(0, 6))}
            keyboardType="number-pad"
            autoComplete="sms-otp"
            maxLength={6}
          />
        ) : (
          <>
            {signingUp ? <TextField label="Your name" value={name} onChangeText={setName} autoCapitalize="words" autoComplete="name" /> : null}
            <TextField
              label="Phone number"
              value={phone}
              onChangeText={(text) => setPhone(text.replace(/\D/g, '').slice(0, 10))}
              keyboardType="phone-pad"
              autoComplete="tel"
              maxLength={10}
              prefix="+91"
              placeholder="10 digit mobile number"
              error={phoneHint}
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
              {resent ? (
                <AppText variant="caption" color="textMuted" accessibilityLiveRegion="polite">
                  We sent a new OTP. Use the latest one.
                </AppText>
              ) : null}
              <PrimaryButton
                variant="outline"
                label={resendIn > 0 ? `Resend OTP in ${formatWait(resendIn)}` : 'Resend OTP'}
                onPress={requestCode}
                disabled={busy || resendIn > 0}
              />
              <PrimaryButton
                tone="leaf"
                label="Use a different number"
                onPress={() => {
                  setChallenge(null);
                  setError(null);
                  setResent(false);
                }}
                disabled={busy}
              />
            </>
          ) : (
            <>
              <PrimaryButton tone="leaf" label="Send OTP" onPress={requestCode} loading={busy} disabled={!detailsValid} />
              <AppText variant="caption" color="textMuted">
                We will send a one-time password (OTP) to this number by SMS. Message and data rates may apply.
              </AppText>
            </>
          )
        ) : (
          <AppText variant="body" color="textMuted">
            Phone sign-in isn&apos;t set up for this build yet. Add the Firebase web settings to .env.
          </AppText>
        )}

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
