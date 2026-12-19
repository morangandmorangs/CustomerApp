import { Link } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { ScreenScroll } from '@/components/catalog/screen-scroll';
import { AppText } from '@/components/ui/app-text';
import { Icon } from '@/components/ui/icon';
import { PrimaryButton } from '@/components/ui/primary-button';
import { TextField } from '@/components/ui/text-field';
import { radii, space } from '@/constants/tokens';
import { useAddAddress, usePinAddress, type DoorFix } from '@/api/customer';
import { ApiError, errorMessage } from '@/api/errors';
import { useSelectedAddress } from '@/hooks/use-selected-address';
import { readDoorFix } from '@/lib/door-pin';
import { lengthError, pincodeError, placeError, tidy } from '@/lib/validation';
import { useAppSelector } from '@/store/hooks';
import { selectIsAuthenticated } from '@/store/slices/auth-slice';
import { makeStyles, useTheme } from '@/theme/theme-provider';

const blank = { label: '', line1: '', city: '', state: '', pincode: '' };

/** The server's message, or the reason the phone couldn't give a pin. */
const pinMessage = (e: unknown) =>
  e instanceof Error && !(e instanceof ApiError) ? e.message : errorMessage(e, 'Could not pin the address.');

export default function AddressScreen() {
  const styles = useStyles();
  const { palette } = useTheme();
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const { addresses, selected, select, isLoading } = useSelectedAddress();
  const addAddress = useAddAddress();
  const pinAddress = usePinAddress();
  const saving = addAddress.isPending;
  const [form, setForm] = useState(blank);
  const [error, setError] = useState<string | null>(null);
  /** The new address's door, pinned before it is saved. */
  const [pin, setPin] = useState<DoorFix | null>(null);
  /** What is being pinned right now: 'new' for the form, or a saved address's id. */
  const [locating, setLocating] = useState<string | null>(null);
  const [pinError, setPinError] = useState<string | null>(null);

  if (!isAuthenticated) {
    return (
      <ScreenScroll>
        <AppText variant="hero">Addresses</AppText>
        <Link href="/sign-in?redirect=/address" asChild>
          <AppText variant="link" color="brand" accessibilityRole="link">
            Sign in to save an address.
          </AppText>
        </Link>
      </ScreenScroll>
    );
  }

  const set = (key: keyof typeof blank) => (value: string) => setForm((f) => ({ ...f, [key]: value }));
  const errors = {
    label: lengthError(form.label, 2, 30, 'The label'),
    line1: lengthError(form.line1, 5, 200, 'The address'),
    city: placeError(form.city, 'The city'),
    state: placeError(form.state, 'The state'),
    pincode: pincodeError(form.pincode),
  };
  const complete = Object.values(form).every((v) => v.trim() !== '') && Object.values(errors).every((e) => e === null);

  async function locate(target: string) {
    setLocating(target);
    setPinError(null);
    try {
      const fix = await readDoorFix();
      if (target === 'new') setPin(fix);
      else await pinAddress.mutateAsync({ id: target, ...fix });
    } catch (e) {
      setPinError(pinMessage(e));
    } finally {
      setLocating(null);
    }
  }

  async function save() {
    setError(null);
    try {
      const saved = await addAddress.mutateAsync({ label: tidy(form.label), line1: tidy(form.line1), city: tidy(form.city), state: tidy(form.state), pincode: form.pincode, ...pin });
      // A new address is where the customer is, so deliver there.
      select(saved.id);
      setForm(blank);
      setPin(null);
    } catch (e) {
      setError(errorMessage(e, 'Could not save the address.'));
    }
  }

  return (
    <ScreenScroll>
      <AppText variant="hero" accessibilityRole="header">
        Addresses
      </AppText>

      {isLoading ? (
        <ActivityIndicator color={palette.brand} />
      ) : addresses && addresses.length > 0 ? (
        addresses.map((a) => (
          <View key={a.id} style={styles.card}>
            <View style={styles.titleRow}>
              <AppText variant="cardTitle" style={styles.fill}>
                {a.label}
              </AppText>
              {a.id === selected?.id ? (
                <AppText variant="labelSelected" color="brand">
                  Delivering here
                </AppText>
              ) : null}
            </View>
            <AppText variant="body" color="textMuted">
              {a.line1}, {a.city}, {a.state} {a.pincode}
            </AppText>
            {a.id !== selected?.id ? (
              <PrimaryButton label="Deliver here" variant="outline" onPress={() => select(a.id)} />
            ) : null}
            {a.location ? (
              <View style={styles.pinned}>
                <Icon name="map-pin" size={16} color="positive" />
                <AppText variant="caption" color="positive">
                  Door pinned on the map{a.location.accuracyM != null ? ` · ±${a.location.accuracyM} m` : ''}
                </AppText>
              </View>
            ) : (
              <PrimaryButton
                label="I'm here: pin this address"
                variant="outline"
                loading={locating === a.id}
                disabled={locating !== null}
                onPress={() => void locate(a.id)}
              />
            )}
          </View>
        ))
      ) : (
        <AppText variant="body" color="textMuted">
          No saved addresses yet.
        </AppText>
      )}
      {pinError && locating === null ? (
        <AppText variant="caption" color="badge" accessibilityRole="alert">
          {pinError}
        </AppText>
      ) : null}

      <AppText variant="h2">Add an address</AppText>
      <TextField label="Label (Home, Work)" value={form.label} onChangeText={set('label')} autoCapitalize="words" maxLength={30} error={errors.label} />
      <TextField label="Address" value={form.line1} onChangeText={set('line1')} autoCapitalize="sentences" autoComplete="street-address" maxLength={200} error={errors.line1} />
      <TextField label="City" value={form.city} onChangeText={set('city')} autoCapitalize="words" maxLength={60} error={errors.city} />
      <TextField label="State" value={form.state} onChangeText={set('state')} autoCapitalize="words" maxLength={60} error={errors.state} />
      <TextField label="Pincode" value={form.pincode} onChangeText={(t) => set('pincode')(t.replace(/\D/g, '').slice(0, 6))} keyboardType="number-pad" autoComplete="postal-code" maxLength={6} error={errors.pincode} />
      <View style={styles.card}>
        <View style={styles.pinned}>
          <Icon name="map-pin" size={16} color={pin ? 'positive' : 'textMuted'} />
          <AppText variant="caption" color={pin ? 'positive' : 'textMuted'} style={styles.fill}>
            {pin
              ? `Door pinned · ±${Math.round(pin.accuracy)} m`
              : 'Pin your door so the delivery partner can find it. Do this while you are at the address.'}
          </AppText>
        </View>
        <PrimaryButton label={pin ? 'Pin again' : 'Pin my door'} variant="outline" loading={locating === 'new'} disabled={locating !== null} onPress={() => void locate('new')} />
      </View>
      {error ? (
        <AppText variant="caption" color="badge" accessibilityRole="alert">
          {error}
        </AppText>
      ) : null}
      <PrimaryButton label="Save address" onPress={save} loading={saving} disabled={!complete} />
    </ScreenScroll>
  );
}

const useStyles = makeStyles((palette) => StyleSheet.create({
  card: {
    backgroundColor: palette.surface,
    borderRadius: radii.card,
    borderWidth: 1,
    borderColor: palette.border,
    padding: space.lg,
    gap: space.xs,
  },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  pinned: { flexDirection: 'row', alignItems: 'center', gap: space.xs },
  fill: { flex: 1, minWidth: 0 },
}));
