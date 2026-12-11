import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { useProducts, type ProductDto } from '@/api/products';
import { AppText } from '@/components/ui/app-text';
import { Icon } from '@/components/ui/icon';
import { formatCurrency } from '@/config/app-config';
import { EVENT_ITEMS, EVENT_TYPES, type EventItem } from '@/data/catalog/events';
import { radii, sizes, space } from '@/constants/tokens';
import { useAppDispatch } from '@/store/hooks';
import { addQuantity } from '@/store/slices/cart-slice';
import { makeStyles, useTheme } from '@/theme/theme-provider';

const MAX_GUESTS = 5000;

/** The product that sells an event item by the kilo, with its price and stock. */
function findOffer(products: ProductDto[] | undefined, item: EventItem) {
  for (const p of products ?? []) {
    if (!p.name.toLowerCase().includes(item.match)) continue;
    if (p.variants?.length) {
      const kilo = p.variants.find((v) => v.id === '1kg');
      if (kilo) return { productId: p.id, variantId: kilo.id, price: kilo.price, stock: kilo.stockCount };
    } else if (p.price != null) {
      return { productId: p.id, variantId: undefined, price: p.price, stock: p.stockCount ?? 0 };
    }
  }
  return undefined;
}

/**
 * Plan an event: pick the occasion and the number of guests, and the planner works out how many
 * kilos of each item to order. The customer can drop items or nudge the amounts, then add the lot to the cart.
 */
export function EventPlanner() {
  const styles = useStyles();
  const { palette } = useTheme();
  const dispatch = useAppDispatch();
  const { data: products, isLoading } = useProducts();

  const [typeId, setTypeId] = useState(EVENT_TYPES[0].id);
  const [guests, setGuests] = useState(EVENT_TYPES[0].defaultGuests);
  const [dropped, setDropped] = useState<Record<string, boolean>>({});
  const [adjust, setAdjust] = useState<Record<string, number>>({});
  const [added, setAdded] = useState(false);

  const type = EVENT_TYPES.find((t) => t.id === typeId) ?? EVENT_TYPES[0];

  const rows = EVENT_ITEMS.map((item) => {
    const offer = findOffer(products, item);
    const suggested = Math.max(1, Math.ceil(item.perGuest * type.portion * guests));
    const qty = Math.max(1, suggested + (adjust[item.id] ?? 0));
    const included = !!offer && !dropped[item.id];
    return { item, offer, qty, included };
  });
  const chosen = rows.filter((r) => r.included);
  const total = chosen.reduce((sum, r) => sum + (r.offer?.price ?? 0) * r.qty, 0);

  const pickType = (id: string) => {
    const next = EVENT_TYPES.find((t) => t.id === id);
    if (!next) return;
    setTypeId(id);
    setGuests(next.defaultGuests);
    setAdjust({});
    setAdded(false);
  };
  const changeGuests = (n: number) => {
    setGuests(Math.min(MAX_GUESTS, Math.max(1, n)));
    setAdjust({});
    setAdded(false);
  };
  const nudge = (id: string, by: number) => {
    setAdjust((a) => ({ ...a, [id]: (a[id] ?? 0) + by }));
    setAdded(false);
  };
  const toggle = (id: string) => {
    setDropped((d) => ({ ...d, [id]: !d[id] }));
    setAdded(false);
  };

  const addAll = () => {
    for (const r of chosen) {
      if (!r.offer) continue;
      dispatch(
        addQuantity({
          productId: r.offer.productId,
          variantId: r.offer.variantId,
          quantity: r.qty,
          max: r.offer.stock,
        }),
      );
    }
    setAdded(true);
  };

  return (
    <View style={styles.wrap}>
      <View style={styles.head}>
        <AppText variant="h2" accessibilityRole="header">
          Plan your event
        </AppText>
        <AppText variant="body" color="textMuted">
          Bulk orders of vegetables, groceries and event essentials. Tell us the occasion and the number of guests.
        </AppText>
      </View>

      <View style={styles.typeRow}>
        {EVENT_TYPES.map((t) => {
          const on = t.id === typeId;
          return (
            <Pressable
              key={t.id}
              onPress={() => pickType(t.id)}
              accessibilityRole="button"
              accessibilityState={{ selected: on }}
              className="active:opacity-80"
              style={[styles.typeCard, on && styles.typeCardOn]}
            >
              <Icon name={t.icon} size={22} color={on ? 'onBrand' : 'brand'} />
              <AppText variant="label" color={on ? 'onBrand' : 'text'}>
                {t.label}
              </AppText>
            </Pressable>
          );
        })}
      </View>
      <AppText variant="caption" color="textMuted">
        {type.blurb}
      </AppText>

      <View style={styles.card}>
        <AppText variant="cardTitle">How many guests?</AppText>
        <View style={styles.guestRow}>
          <Pressable
            onPress={() => changeGuests(guests - 10)}
            accessibilityRole="button"
            accessibilityLabel="10 fewer guests"
            className="active:opacity-70"
            style={styles.round}
          >
            <Icon name="minus" size={20} color="brand" />
          </Pressable>
          <TextInput
            value={String(guests)}
            onChangeText={(t) => changeGuests(parseInt(t.replace(/\D/g, ''), 10) || 1)}
            keyboardType="number-pad"
            maxLength={4}
            accessibilityLabel="Number of guests"
            style={styles.guestInput}
            placeholderTextColor={palette.textMuted}
          />
          <Pressable
            onPress={() => changeGuests(guests + 10)}
            accessibilityRole="button"
            accessibilityLabel="10 more guests"
            className="active:opacity-70"
            style={styles.round}
          >
            <Icon name="plus" size={20} color="brand" />
          </Pressable>
        </View>
        <View style={styles.quickRow}>
          {type.quickGuests.map((n) => (
            <Pressable
              key={n}
              onPress={() => changeGuests(n)}
              accessibilityRole="button"
              className="active:opacity-80"
              style={[styles.quick, n === guests && styles.quickOn]}
            >
              <AppText variant="label" color={n === guests ? 'onBrand' : 'text'}>
                {n}
              </AppText>
            </Pressable>
          ))}
        </View>
      </View>

      <View style={styles.card}>
        <AppText variant="cardTitle">What you will need</AppText>
        <AppText variant="caption" color="textMuted">
          For {guests} guests. Change an amount or remove what you do not need.
        </AppText>
        {isLoading ? (
          <AppText variant="body" color="textMuted">
            Checking what is in stock...
          </AppText>
        ) : null}
        {rows.map(({ item, offer, qty, included }) => (
          <View key={item.id} style={styles.itemRow}>
            <Pressable
              onPress={() => toggle(item.id)}
              disabled={!offer}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: included, disabled: !offer }}
              accessibilityLabel={item.name}
              className="active:opacity-70"
              style={[styles.check, included && styles.checkOn, !offer && styles.checkOff]}
            >
              {included ? <Icon name="check" size={16} color="onBrand" /> : null}
            </Pressable>
            <View style={styles.itemName}>
              <AppText variant="body" color={offer ? 'text' : 'textMuted'}>
                {item.name}
              </AppText>
              <AppText variant="caption" color="textMuted">
                {offer ? `${formatCurrency(offer.price)} per kg` : 'Not available yet'}
              </AppText>
            </View>
            {offer ? (
              <View style={styles.qty}>
                <Pressable
                  onPress={() => nudge(item.id, -1)}
                  disabled={qty <= 1}
                  accessibilityRole="button"
                  accessibilityLabel={`Less ${item.name}`}
                  className="active:opacity-70"
                  style={[styles.small, qty <= 1 && styles.dim]}
                >
                  <Icon name="minus" size={16} color="brand" />
                </Pressable>
                <AppText variant="button" style={styles.qtyText}>
                  {qty} kg
                </AppText>
                <Pressable
                  onPress={() => nudge(item.id, 1)}
                  disabled={qty >= offer.stock}
                  accessibilityRole="button"
                  accessibilityLabel={`More ${item.name}`}
                  className="active:opacity-70"
                  style={[styles.small, qty >= offer.stock && styles.dim]}
                >
                  <Icon name="plus" size={16} color="brand" />
                </Pressable>
              </View>
            ) : null}
          </View>
        ))}
      </View>

      <View style={styles.summary}>
        <View style={styles.summaryText}>
          <AppText variant="caption" color="textMuted">
            {chosen.length} {chosen.length === 1 ? 'item' : 'items'}, estimated total
          </AppText>
          <AppText variant="h2">{formatCurrency(total)}</AppText>
        </View>
        {added ? (
          <Pressable
            onPress={() => router.navigate('/cart')}
            accessibilityRole="button"
            className="active:opacity-80"
            style={styles.cta}
          >
            <AppText variant="button" color="onBrand">
              View cart
            </AppText>
          </Pressable>
        ) : (
          <Pressable
            onPress={addAll}
            disabled={chosen.length === 0}
            accessibilityRole="button"
            className="active:opacity-80"
            style={[styles.cta, chosen.length === 0 && styles.dim]}
          >
            <AppText variant="button" color="onBrand">
              Add all to cart
            </AppText>
          </Pressable>
        )}
      </View>
    </View>
  );
}

const useStyles = makeStyles((palette) =>
  StyleSheet.create({
    wrap: { gap: space.md },
    head: { gap: space.xs },
    typeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
    typeCard: {
      flexGrow: 1,
      flexBasis: '45%',
      minHeight: sizes.touch,
      flexDirection: 'row',
      alignItems: 'center',
      gap: space.sm,
      padding: space.md,
      borderRadius: radii.tile,
      borderWidth: 1,
      borderColor: palette.border,
      backgroundColor: palette.surface,
    },
    typeCardOn: { backgroundColor: palette.brand, borderColor: palette.brand },
    card: {
      gap: space.md,
      padding: space.lg,
      borderRadius: radii.card,
      borderWidth: 1,
      borderColor: palette.border,
      backgroundColor: palette.surface,
    },
    guestRow: { flexDirection: 'row', alignItems: 'center', gap: space.md },
    round: {
      width: sizes.touch,
      height: sizes.touch,
      borderRadius: radii.full,
      backgroundColor: palette.brandTint,
      alignItems: 'center',
      justifyContent: 'center',
    },
    guestInput: {
      flex: 1,
      minHeight: sizes.touch,
      textAlign: 'center',
      fontSize: 22,
      color: palette.text,
      borderRadius: radii.search,
      borderWidth: 1,
      borderColor: palette.border,
      backgroundColor: palette.bg,
    },
    quickRow: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
    quick: {
      minHeight: 36,
      paddingHorizontal: space.lg,
      borderRadius: radii.full,
      borderWidth: 1,
      borderColor: palette.border,
      justifyContent: 'center',
    },
    quickOn: { backgroundColor: palette.brand, borderColor: palette.brand },
    itemRow: { flexDirection: 'row', alignItems: 'center', gap: space.md, minHeight: sizes.touch },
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
    checkOff: { opacity: 0.4 },
    itemName: { flex: 1 },
    qty: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
    small: {
      width: 32,
      height: 32,
      borderRadius: radii.full,
      backgroundColor: palette.brandTint,
      alignItems: 'center',
      justifyContent: 'center',
    },
    qtyText: { minWidth: 48, textAlign: 'center' },
    dim: { opacity: 0.4 },
    summary: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: space.md,
      padding: space.lg,
      borderRadius: radii.card,
      backgroundColor: palette.brandTint,
    },
    summaryText: { flexShrink: 1 },
    cta: {
      minHeight: sizes.touch,
      paddingHorizontal: space.xl,
      borderRadius: radii.full,
      backgroundColor: palette.brand,
      justifyContent: 'center',
    },
  }),
);
