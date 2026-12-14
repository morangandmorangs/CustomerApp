import * as Notifications from 'expo-notifications';
import { router } from 'expo-router';
import { useEffect } from 'react';
import { Platform } from 'react-native';

import { apiRequest } from '@/api/client';

/**
 * Push alerts about the customer's orders (payment confirmed, accepted, ready, on the way, delivered,
 * cancelled, refunded). The backend sends them through Firebase Cloud Messaging, so the token is the device's
 * own FCM token.
 *
 * - Android only: on iOS the device token is an APNs token, which FCM won't take without extra setup.
 * - Needs a development build with `google-services.json`; Expo Go on Android has no remote push and the web
 *   build has none. There it quietly does nothing, and the orders screen's 20-second poll still shows changes.
 * - An alert is never required for an order to move: the backend sends it after the change is saved.
 */

const CHANNEL_ID = 'orders';

// expo-notifications has no web support: its calls throw there, so every one below is skipped on web.
const supported = Platform.OS !== 'web';

if (supported) {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
}

async function deviceToken(): Promise<string | null> {
  if (Platform.OS !== 'android') return null;
  try {
    await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
      name: 'Order updates',
      // eslint-disable-next-line import/namespace -- an enum the lint rule can't see; the types are fine
      importance: Notifications.AndroidImportance.HIGH,
    });
    let { granted } = await Notifications.getPermissionsAsync();
    if (!granted) ({ granted } = await Notifications.requestPermissionsAsync());
    if (!granted) return null;
    const token = await Notifications.getDevicePushTokenAsync();
    return typeof token.data === 'string' ? token.data : null;
  } catch {
    return null;
  }
}

/** This phone's current token, kept so sign-out can unregister exactly this device. */
let registeredToken: string | null = null;

async function sendToken(token: string) {
  registeredToken = token;
  try {
    await apiRequest('/notifications/token', { method: 'POST', body: { token, platform: Platform.OS } });
  } catch {
    // Alerts are an extra: a failed registration is retried next launch.
  }
}

/**
 * Removes this phone from the signed-in customer's alerts. Call it BEFORE signing out (it needs the sign-in),
 * so the next person on this phone never gets this customer's alerts. The backend checks the token belongs to
 * this account. A failure is ignored: the backend also moves the token to whoever signs in next.
 */
export async function unregisterDevice() {
  const token = registeredToken;
  registeredToken = null;
  if (!token) return;
  try {
    await apiRequest('/notifications/token', { method: 'DELETE', body: { token } });
  } catch {
    // Offline at sign-out: the next sign-in on this phone takes the token over.
  }
}

/** A tapped alert opens the customer's orders, where the order it is about is listed. */
function open(data: Record<string, unknown> | undefined) {
  if (typeof data?.orderId === 'string') router.push('/order-again');
}

/** Registers this phone for alerts while the customer is signed in, and opens orders when one is tapped. */
export function usePushRegistration(signedIn: boolean) {
  useEffect(() => {
    if (!supported || !signedIn) return;
    let cancelled = false;
    void deviceToken().then((token) => {
      if (token && !cancelled) void sendToken(token);
    });
    const rolled = Notifications.addPushTokenListener((token) => {
      if (typeof token.data === 'string') void sendToken(token.data);
    });
    const tapped = Notifications.addNotificationResponseReceivedListener((response) => {
      open(response.notification.request.content.data);
    });
    void Notifications.getLastNotificationResponseAsync().then((response) => {
      if (response && !cancelled) open(response.notification.request.content.data);
    });
    return () => {
      cancelled = true;
      rolled.remove();
      tapped.remove();
    };
  }, [signedIn]);
}
