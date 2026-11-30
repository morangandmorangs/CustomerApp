import * as Location from 'expo-location';

import type { DoorFix } from '@/api/customer';

/** The backend's limit for a door pin (indoors, GPS is weaker than outside). */
export const DOOR_FIX_MAX_ACCURACY_M = 100;

/**
 * Reads where the phone is now, to pin a delivery address to its door. Asks for location permission the
 * first time. Throws a message to show when it can't get a usable fix.
 */
export async function readDoorFix(): Promise<DoorFix> {
  const { granted } = await Location.requestForegroundPermissionsAsync();
  if (!granted) throw new Error('Allow location access to pin your door.');
  let position: Location.LocationObject;
  try {
    position = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Highest });
  } catch {
    throw new Error('Could not read your location. Turn on location and try again.');
  }
  const accuracy = position.coords.accuracy;
  if (accuracy == null) throw new Error('Could not tell how accurate your location is. Try again.');
  if (accuracy > DOOR_FIX_MAX_ACCURACY_M) {
    throw new Error(`Your location is only accurate to ${Math.round(accuracy)} m. Go near a window or step outside, then try again.`);
  }
  return { lat: position.coords.latitude, lng: position.coords.longitude, accuracy, mocked: position.mocked === true };
}
