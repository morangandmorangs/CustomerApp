import '@/global.css';

import {
  Montserrat_400Regular,
  Montserrat_500Medium,
  Montserrat_600SemiBold,
  Montserrat_700Bold,
  Montserrat_800ExtraBold,
  useFonts,
} from '@expo-google-fonts/montserrat';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider as NavigationThemeProvider } from 'expo-router';
import Head from 'expo-router/head';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, type ReactNode } from 'react';
import { QueryClientProvider } from '@tanstack/react-query';
import { PersistQueryClientProvider } from '@tanstack/react-query-persist-client';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';

import { persistOptions, queryClient } from '@/api/query-client';
import { typography } from '@/constants/tokens';
import { usePushRegistration } from '@/lib/push';
import { AppStateProvider } from '@/state/app-state';
import { useAppSelector } from '@/store/hooks';
import { selectIsAuthenticated } from '@/store/slices/auth-slice';
import { persistor, store } from '@/store/store';
import { WebFrame } from '@/components/web-frame';
import { ThemeProvider, useTheme } from '@/theme/theme-provider';

SplashScreen.preventAutoHideAsync();

/** The navigator, themed. It sits inside ThemeProvider so a change of mode repaints it. */
/** The query cache, restored from the phone on native (catalogue and banners) so the shelves show at once. */
function QueryProvider({ children }: { children: ReactNode }) {
  return persistOptions ? (
    <PersistQueryClientProvider client={queryClient} persistOptions={persistOptions}>
      {children}
    </PersistQueryClientProvider>
  ) : (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
}

function RootStack() {
  const { scheme, palette } = useTheme();
  usePushRegistration(useAppSelector(selectIsAuthenticated));
  const base = scheme === 'dark' ? DarkTheme : DefaultTheme;
  const navigationTheme = {
    ...base,
    colors: {
      ...base.colors,
      primary: palette.brand,
      background: palette.bg,
      card: palette.surface,
      text: palette.text,
      border: palette.border,
    },
  };

  return (
    <NavigationThemeProvider value={navigationTheme}>
      <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerTintColor: palette.brand,
          headerTitleStyle: typography.cardTitle,
          headerBackButtonDisplayMode: 'minimal',
          contentStyle: { backgroundColor: palette.bg },
        }}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="address" options={{ presentation: 'modal', title: 'Address' }} />
        <Stack.Screen name="sign-in" options={{ title: 'Sign in' }} />
        <Stack.Screen name="checkout" options={{ title: 'Checkout' }} />
        <Stack.Screen name="wallet" options={{ headerShown: false }} />
        <Stack.Screen name="notifications" options={{ title: 'Notifications' }} />
        <Stack.Screen name="profile/index" options={{ headerShown: false }} />
          <Stack.Screen name="profile/edit" options={{ title: 'Edit profile' }} />
        <Stack.Screen name="search" options={{ title: 'Search' }} />
        <Stack.Screen name="category/[slug]" options={{ title: 'Category' }} />
        <Stack.Screen name="product/[id]" options={{ title: 'Product' }} />
        <Stack.Screen name="restaurant/[id]" options={{ title: 'Restaurant' }} />
        <Stack.Screen name="banner/[id]" options={{ title: 'Offer' }} />
        <Stack.Screen name="plan/index" options={{ title: 'Plan' }} />
        <Stack.Screen name="plan/ai-diet-planner" options={{ title: 'AI Diet Planner' }} />
      </Stack>
    </NavigationThemeProvider>
  );
}

export default function RootLayout() {
  // On failure the app still renders; text falls back to the system sans.
  const [fontsLoaded, fontError] = useFonts({
    Montserrat_400Regular,
    Montserrat_500Medium,
    Montserrat_600SemiBold,
    Montserrat_700Bold,
    Montserrat_800ExtraBold,
  });
  const ready = fontsLoaded || fontError != null;

  useEffect(() => {
    if (ready) SplashScreen.hideAsync();
  }, [ready]);

  if (!ready) return null;

  return (
    <>
      <Head>
        <title>Local Mart</title>
        <meta name="description" content="Local Mart: groceries, food and more from shops near you." />
        <meta name="theme-color" content="#208AEF" />
      </Head>
      <Provider store={store}>
      <QueryProvider>
        <PersistGate loading={null} persistor={persistor}>
          <ThemeProvider>
            <AppStateProvider>
              <WebFrame>
                <RootStack />
              </WebFrame>
            </AppStateProvider>
          </ThemeProvider>
        </PersistGate>
      </QueryProvider>
      </Provider>
    </>
  );
}
