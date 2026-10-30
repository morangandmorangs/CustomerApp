import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { radii, space } from '@/constants/tokens';
import { makeStyles } from '@/theme/theme-provider';

import { AppText } from './app-text';

/** A short message that clears itself after two seconds. Render `<Toast message={message} />` once per screen. */
export function useToast() {
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!message) return;
    const id = setTimeout(() => setMessage(null), 2000);
    return () => clearTimeout(id);
  }, [message]);

  return { message, show: setMessage };
}

export function Toast({ message }: { message: string | null }) {
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  if (!message) return null;
  return (
    <View pointerEvents="none" style={[styles.toast, { bottom: insets.bottom + space.xl }]}>
      <AppText variant="body" color="onBrand">
        {message}
      </AppText>
    </View>
  );
}

const useStyles = makeStyles((palette) =>
  StyleSheet.create({
    toast: {
      position: 'absolute',
      alignSelf: 'center',
      paddingHorizontal: space.lg,
      paddingVertical: space.md,
      borderRadius: radii.full,
      backgroundColor: palette.inkDark,
    },
  })
);
