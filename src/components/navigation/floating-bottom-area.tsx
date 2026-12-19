import { usePathname } from 'expo-router';
import { createContext, use, useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { Animated, StyleSheet, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { appConfig } from '@/config/app-config';
import { space } from '@/constants/tokens';
import { useAppSelector } from '@/store/hooks';
import { selectCartLines, selectTotalItems } from '@/store/slices/cart-slice';
import { useAppState } from '@/state/app-state';

import { BottomNav } from './bottom-nav';
import { CartSummaryNav } from './cart-summary-nav';
import { FreeDeliveryBar } from './free-delivery-bar';

/** Space screens must leave at the bottom of their scroll content so nothing hides behind the bars. */
const FloatingInsetContext = createContext(0);

export function useFloatingBottomInset() {
  return use(FloatingInsetContext);
}

type ScrollEvent = NativeSyntheticEvent<NativeScrollEvent>;

const noopScroll = (_event: ScrollEvent) => {};
const ScrollContext = createContext(noopScroll);

/**
 * Pass the result to a screen's ScrollView `onScroll` (with `scrollEventThrottle={16}`):
 * scrolling down slides the tab bar away, scrolling up or reaching the end brings it back.
 */
export function useHideBarsOnScroll() {
  return use(ScrollContext);
}

/** Scrolled less than this since the last event counts as noise, not a direction. */
const SCROLL_THRESHOLD = 6;
/** The bars stay put near the top of a page. */
const ALWAYS_SHOWN_ABOVE = 48;
/**
 * Near the end of a page the bars come back, into the space the page keeps free for them,
 * so it never ends on a blank band.
 */
const SHOWN_NEAR_END = 24;

export function FloatingBottomAreaProvider({ children }: { children: ReactNode }) {
  const insets = useSafeAreaInsets();
  const pathname = usePathname();
  const { deliveryBarDismissed, dismissDeliveryBar } = useAppState();
  const cartCount = useAppSelector(selectTotalItems);
  const cartLines = useAppSelector(selectCartLines);
  // The cart as it was when the shopper asked for the tabs back; any change to it brings the summary back.
  const [tabsShownFor, setTabsShownFor] = useState<typeof cartLines | null>(null);
  const [areaHeight, setAreaHeight] = useState(0);
  const [slide] = useState(() => new Animated.Value(0));
  const hidden = useRef(false);
  const lastY = useRef(0);

  const bottomOffset = Math.max(insets.bottom, space.floatingMargin);
  const showDeliveryBar = pathname === '/' && !deliveryBarDismissed;
  // A filled cart swaps the tabs for its summary, except on the Cart tab, whose own Place Order button takes the place.
  const onFilledCart = pathname === '/cart' && cartCount > 0;
  const showCartSummary = cartCount > 0 && tabsShownFor !== cartLines;

  const hideDistance = onFilledCart ? 0 : areaHeight + bottomOffset + space.lg;

  const setHidden = useCallback(
    (next: boolean) => {
      if (hidden.current === next) return;
      hidden.current = next;
      Animated.timing(slide, {
        toValue: next ? hideDistance : 0,
        duration: 220,
        useNativeDriver: true,
      }).start();
    },
    [slide, hideDistance]
  );

  const onScroll = useCallback(
    ({ nativeEvent }: ScrollEvent) => {
      const { contentOffset, contentSize, layoutMeasurement } = nativeEvent;
      const y = contentOffset.y;
      const maxY = Math.max(contentSize.height - layoutMeasurement.height, 0);
      const delta = y - lastY.current;
      lastY.current = y;

      if (y <= ALWAYS_SHOWN_ABOVE) setHidden(false);
      // Past either end the list is bouncing, which would read as a scroll the other way.
      else if (y > maxY) return;
      else if (y >= maxY - SHOWN_NEAR_END) setHidden(false);
      else if (delta > SCROLL_THRESHOLD) setHidden(true);
      else if (delta < -SCROLL_THRESHOLD) setHidden(false);
    },
    [setHidden]
  );

  // A new tab starts at the top with the bars showing.
  useEffect(() => {
    lastY.current = 0;
    setHidden(false);
  }, [pathname, setHidden]);

  return (
    <FloatingInsetContext value={hideDistance}>
      <ScrollContext value={onScroll}>{children}</ScrollContext>
      {onFilledCart ? null : (
        <Animated.View
          pointerEvents="box-none"
          onLayout={(e) => setAreaHeight(e.nativeEvent.layout.height)}
          style={[styles.area, { bottom: bottomOffset, transform: [{ translateY: slide }] }]}>
          {showDeliveryBar ? (
            <FreeDeliveryBar
              threshold={appConfig.freeDeliveryThreshold}
              onDismiss={dismissDeliveryBar}
            />
          ) : null}
          {showCartSummary ? (
            <CartSummaryNav onShowTabs={() => setTabsShownFor(cartLines)} />
          ) : (
            <BottomNav cartCount={cartCount} />
          )}
        </Animated.View>
      )}
    </FloatingInsetContext>
  );
}

const styles = StyleSheet.create({
  area: {
    position: 'absolute',
    left: space.floatingMargin,
    right: space.floatingMargin,
    gap: space.floatingGap,
  },
});
