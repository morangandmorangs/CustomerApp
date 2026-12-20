/**
 * Phone OTP: Firebase texts a code, the person types it, and we hand the resulting Firebase ID token to
 * the backend (`useFirebaseLoginMutation`), which verifies it. The token is the only thing the backend trusts.
 *
 * Native uses `@react-native-firebase/auth`, which runs in a development build, not Expo Go, and reads the
 * per-platform config files named in `app.json`. The web build uses the Firebase JS SDK (`phone-auth.web.ts`).
 */
import Constants, { ExecutionEnvironment } from 'expo-constants';

import { startAppCheck } from './app-check';
import { toE164, type OtpChallenge } from './phone-auth-shared';

export { otpErrorMessage, toE164, type OtpChallenge } from './phone-auth-shared';

export const phoneOtpAvailable = true;

/**
 * Firebase's fictional test numbers (comma-separated, e.g. +919394456602). A sideloaded build can't pass Play
 * Integrity, so Firebase would open a reCAPTCHA web page even for these. For them only, skip the app check:
 * Firebase accepts it for test numbers and refuses it for every real number.
 */
const testNumbers = (process.env.EXPO_PUBLIC_OTP_TEST_NUMBERS ?? '').split(',').map((n) => n.trim()).filter(Boolean);


const expoGoMessage = 'Phone sign-in needs the development build of this app. It does not run in Expo Go.';

export async function sendOtp(phone: string): Promise<OtpChallenge> {
  // Expo Go has no Firebase native module, and importing the package there crashes with a red screen
  // that a try/catch can't intercept, so don't even try.
  if (Constants.executionEnvironment === ExecutionEnvironment.StoreClient) throw new Error(expoGoMessage);

  // Loaded lazily so a build without the native module can still open the app.
  let auth: typeof import('@react-native-firebase/auth');
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    auth = require('@react-native-firebase/auth');
  } catch {
    throw new Error(expoGoMessage);
  }
  startAppCheck();
  const e164 = toE164(phone);
  auth.getAuth().settings.appVerificationDisabledForTesting = testNumbers.includes(e164);
  const confirmation = await auth.signInWithPhoneNumber(auth.getAuth(), e164);
  return {
    async confirm(code) {
      const credential = await confirmation.confirm(code.trim());
      // Android can finish sign-in on its own (auto-retrieval) and confirm() then resolves null.
      const user = credential?.user ?? auth.getAuth().currentUser;
      if (!user) throw new Error('Could not complete sign-in. Try again.');
      return user.getIdToken();
    },
  };
}
