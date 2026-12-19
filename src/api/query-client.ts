import AsyncStorage from '@react-native-async-storage/async-storage';
import { createAsyncStoragePersister } from '@tanstack/query-async-storage-persister';
import { focusManager, QueryClient, type Query } from '@tanstack/react-query';
import type { PersistQueryClientProviderProps } from '@tanstack/react-query-persist-client';
import Constants from 'expo-constants';
import { AppState, Platform } from 'react-native';

import { ApiError } from './errors';

/**
 * Server data lives here (TanStack Query); Redux keeps only client state (sign-in, cart). The cache is
 * cleared on sign-out so the next customer never sees it. Only public data is saved on the device (see
 * `persistOptions`); nothing about the signed-in customer is.
 */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      gcTime: 5 * 60_000,
      // Retry only what may be temporary: no connection, or a server error. A 4xx will not change.
      retry: (failureCount, error) => failureCount < 2 && !(error instanceof ApiError && error.status >= 400 && error.status < 500),
    },
    mutations: { retry: false },
  },
});

// On native there is no window focus; treat the app coming to the foreground as focus.
if (Platform.OS !== 'web') {
  focusManager.setEventListener((handleFocus) => {
    const subscription = AppState.addEventListener('change', (state) => handleFocus(state === 'active'));
    return () => subscription.remove();
  });
}

/** The catalogue and the banners: the same for every shopper, so safe to keep on the phone between launches. */
const isPublic = (query: Query) => query.queryKey[0] === 'products' || query.queryKey[0] === 'banners';

/**
 * Saves the public queries to AsyncStorage, so a cold start shows the shelves at once and asks the server
 * only once they are stale. Native only: the web build is statically rendered, and the browser caches anyway.
 * A new app version starts clean (`buster`), in case the saved shapes changed.
 */
export const persistOptions: PersistQueryClientProviderProps['persistOptions'] | null =
  Platform.OS === 'web'
    ? null
    : {
        persister: createAsyncStoragePersister({ storage: AsyncStorage, key: 'localmart-query-cache' }),
        maxAge: 24 * 60 * 60_000,
        buster: Constants.expoConfig?.version ?? '',
        dehydrateOptions: { shouldDehydrateQuery: (query) => query.state.status === 'success' && isPublic(query) },
      };
