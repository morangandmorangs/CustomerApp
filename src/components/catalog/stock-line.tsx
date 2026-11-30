import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { Icon } from '@/components/ui/icon';
import { space } from '@/constants/tokens';
import { LOW_STOCK_THRESHOLD } from '@/data/catalog/restaurants';

/** Three states, each in words so colour is never the only signal. */
export function StockLine({ stockCount }: { stockCount: number }) {
  if (stockCount === 0) {
    return (
      <AppText variant="label" color="badge">
        Out of stock
      </AppText>
    );
  }
  if (stockCount <= LOW_STOCK_THRESHOLD) {
    return (
      <AppText variant="label" color="badge">
        Only {stockCount} left
      </AppText>
    );
  }
  return (
    <View style={styles.row}>
      <Icon name="check" size={14} color="positive" strokeWidth={2.4} />
      <AppText variant="label" color="positive">
        {stockCount} in stock
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: space.xs },
});
