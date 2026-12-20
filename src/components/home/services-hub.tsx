import { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { Icon } from '@/components/ui/icon';
import { radii, sizes, space } from '@/constants/tokens';
import {
  TIME_SLOTS,
  TYRE_SERVICES,
  VEHICLES,
  type VehicleKind,
} from '@/data/catalog/local-services';
import { makeStyles, useTheme } from '@/theme/theme-provider';

/** The Services chip: the list of local services, opening the tyre service request for now. */
export function ServicesHub() {
  const styles = useStyles();
  const [open, setOpen] = useState(false);

  if (open) return <TyreRequest onBack={() => setOpen(false)} />;

  return (
    <View style={styles.wrap}>
      <View style={styles.head}>
        <AppText variant="h2" accessibilityRole="header">
          Local services
        </AppText>
        <AppText variant="body" color="textMuted">
          Trusted help near you, booked in Local Mart.
        </AppText>
      </View>
      <Pressable
        onPress={() => setOpen(true)}
        accessibilityRole="button"
        className="active:opacity-80"
        style={styles.serviceCard}
      >
        <View style={styles.iconCircle}>
          <Icon name="wrench" size={26} color="brand" />
        </View>
        <View style={styles.flex}>
          <AppText variant="cardTitle">Tyre services</AppText>
          <AppText variant="caption" color="textMuted">
            Puncture repair, new tyres, air, balancing and alignment for two and four wheelers.
          </AppText>
        </View>
        <Icon name="chevron-right" size={20} color="textMuted" />
      </Pressable>
      <AppText variant="caption" color="textMuted">
        More services are coming soon.
      </AppText>
    </View>
  );
}

function TyreRequest({ onBack }: { onBack: () => void }) {
  const styles = useStyles();
  const { palette } = useTheme();
  const [vehicle, setVehicle] = useState<VehicleKind>('two-wheeler');
  const [picked, setPicked] = useState<string[]>([]);
  const [slot, setSlot] = useState<string>(TIME_SLOTS[0]);
  const [notes, setNotes] = useState('');
  const [done, setDone] = useState(false);

  const services = TYRE_SERVICES.filter((s) => s.vehicles.includes(vehicle));
  const chosen = services.filter((s) => picked.includes(s.id));
  const vehicleInfo = VEHICLES.find((v) => v.id === vehicle);

  const pickVehicle = (id: VehicleKind) => {
    setVehicle(id);
    // Keep only the services the new vehicle offers.
    setPicked((p) => p.filter((sid) => TYRE_SERVICES.find((s) => s.id === sid)?.vehicles.includes(id)));
  };
  const toggle = (id: string) =>
    setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));

  if (done) {
    return (
      <View style={styles.doneCard}>
        <View style={styles.iconCircle}>
          <Icon name="clock" size={28} color="brand" />
        </View>
        <AppText variant="h2" style={styles.center}>
          Booking opens soon
        </AppText>
        <AppText variant="body" color="textMuted" style={styles.center}>
          Online booking for tyre services is not open yet. Nothing has been sent.
        </AppText>
        <View style={styles.summary}>
          <AppText variant="label" color="textMuted">
            YOUR REQUEST
          </AppText>
          <AppText variant="body">
            {vehicleInfo?.label}: {chosen.map((s) => s.label).join(', ')}
          </AppText>
          <AppText variant="caption" color="textMuted">
            {slot}
            {notes.trim() ? `, ${notes.trim()}` : ''}
          </AppText>
        </View>
        <Pressable
          onPress={() => setDone(false)}
          accessibilityRole="button"
          className="active:opacity-80"
          style={styles.cta}
        >
          <AppText variant="button" color="onBrand">
            Edit request
          </AppText>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.wrap}>
      <Pressable
        onPress={onBack}
        accessibilityRole="button"
        className="active:opacity-70"
        style={styles.back}
      >
        <Icon name="arrow-left" size={18} color="brand" />
        <AppText variant="link" color="brand">
          All services
        </AppText>
      </Pressable>
      <AppText variant="h2" accessibilityRole="header">
        Tyre services
      </AppText>

      <View style={styles.card}>
        <AppText variant="cardTitle">Your vehicle</AppText>
        <View style={styles.row}>
          {VEHICLES.map((v) => {
            const on = v.id === vehicle;
            return (
              <Pressable
                key={v.id}
                onPress={() => pickVehicle(v.id)}
                accessibilityRole="button"
                accessibilityState={{ selected: on }}
                className="active:opacity-80"
                style={[styles.vehicle, on && styles.vehicleOn]}
              >
                <Icon name={v.icon} size={26} color={on ? 'onBrand' : 'brand'} />
                <AppText variant="button" color={on ? 'onBrand' : 'text'}>
                  {v.label}
                </AppText>
                <AppText variant="caption" color={on ? 'onBrandMuted' : 'textMuted'}>
                  {v.hint}
                </AppText>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={styles.card}>
        <AppText variant="cardTitle">What do you need?</AppText>
        {services.map((s) => {
          const on = picked.includes(s.id);
          return (
            <Pressable
              key={s.id}
              onPress={() => toggle(s.id)}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: on }}
              className="active:opacity-80"
              style={styles.serviceRow}
            >
              <View style={[styles.check, on && styles.checkOn]}>
                {on ? <Icon name="check" size={16} color="onBrand" /> : null}
              </View>
              <View style={styles.flex}>
                <AppText variant="body">{s.label}</AppText>
                <AppText variant="caption" color="textMuted">
                  {s.detail}
                </AppText>
              </View>
            </Pressable>
          );
        })}
      </View>

      <View style={styles.card}>
        <AppText variant="cardTitle">When?</AppText>
        <View style={styles.wrapRow}>
          {TIME_SLOTS.map((t) => (
            <Pressable
              key={t}
              onPress={() => setSlot(t)}
              accessibilityRole="button"
              accessibilityState={{ selected: t === slot }}
              className="active:opacity-80"
              style={[styles.pill, t === slot && styles.pillOn]}
            >
              <AppText variant="label" color={t === slot ? 'onBrand' : 'text'}>
                {t}
              </AppText>
            </Pressable>
          ))}
        </View>
        <TextInput
          value={notes}
          onChangeText={setNotes}
          placeholder="Tyre size, vehicle model or the problem (optional)"
          placeholderTextColor={palette.textMuted}
          multiline
          maxLength={300}
          accessibilityLabel="Notes"
          style={styles.notes}
        />
      </View>

      <Pressable
        onPress={() => setDone(true)}
        disabled={chosen.length === 0}
        accessibilityRole="button"
        className="active:opacity-80"
        style={[styles.cta, chosen.length === 0 && styles.dim]}
      >
        <AppText variant="button" color="onBrand">
          {chosen.length === 0 ? 'Choose a service' : `Request ${chosen.length} ${chosen.length === 1 ? 'service' : 'services'}`}
        </AppText>
      </Pressable>
    </View>
  );
}

const useStyles = makeStyles((palette) =>
  StyleSheet.create({
    wrap: { gap: space.md },
    head: { gap: space.xs },
    flex: { flex: 1 },
    center: { textAlign: 'center' },
    row: { flexDirection: 'row', gap: space.sm },
    wrapRow: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
    back: { flexDirection: 'row', alignItems: 'center', gap: space.xs, minHeight: sizes.touch },
    serviceCard: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: space.md,
      padding: space.lg,
      borderRadius: radii.card,
      borderWidth: 1,
      borderColor: palette.border,
      backgroundColor: palette.surface,
    },
    iconCircle: {
      width: 52,
      height: 52,
      borderRadius: radii.full,
      backgroundColor: palette.brandTint,
      alignItems: 'center',
      justifyContent: 'center',
    },
    card: {
      gap: space.md,
      padding: space.lg,
      borderRadius: radii.card,
      borderWidth: 1,
      borderColor: palette.border,
      backgroundColor: palette.surface,
    },
    vehicle: {
      flex: 1,
      alignItems: 'center',
      gap: space.xs,
      padding: space.md,
      borderRadius: radii.tile,
      borderWidth: 1,
      borderColor: palette.border,
      backgroundColor: palette.bg,
    },
    vehicleOn: { backgroundColor: palette.brand, borderColor: palette.brand },
    serviceRow: { flexDirection: 'row', alignItems: 'center', gap: space.md, minHeight: sizes.touch },
    check: {
      width: 24,
      height: 24,
      borderRadius: 6,
      borderWidth: 2,
      borderColor: palette.border,
      alignItems: 'center',
      justifyContent: 'center',
    },
    checkOn: { backgroundColor: palette.brand, borderColor: palette.brand },
    pill: {
      minHeight: 36,
      paddingHorizontal: space.lg,
      borderRadius: radii.full,
      borderWidth: 1,
      borderColor: palette.border,
      justifyContent: 'center',
    },
    pillOn: { backgroundColor: palette.brand, borderColor: palette.brand },
    notes: {
      minHeight: 72,
      padding: space.md,
      textAlignVertical: 'top',
      color: palette.text,
      borderRadius: radii.search,
      borderWidth: 1,
      borderColor: palette.border,
      backgroundColor: palette.bg,
    },
    cta: {
      minHeight: sizes.touch,
      alignItems: 'center',
      paddingHorizontal: space.xl,
      borderRadius: radii.full,
      backgroundColor: palette.brand,
      justifyContent: 'center',
    },
    dim: { opacity: 0.5 },
    doneCard: {
      alignItems: 'center',
      gap: space.md,
      padding: space.xl,
      borderRadius: radii.card,
      borderWidth: 1,
      borderColor: palette.border,
      backgroundColor: palette.surface,
    },
    summary: {
      alignSelf: 'stretch',
      gap: space.xs,
      padding: space.md,
      borderRadius: radii.tile,
      backgroundColor: palette.brandTint,
    },
  }),
);
