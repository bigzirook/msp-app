import Geolocation from '@react-native-community/geolocation';
import { PermissionsAndroid, Platform } from 'react-native';
import type { Coords } from '../api/types';

export class LocationError extends Error {}

async function ensurePermission(): Promise<void> {
  if (Platform.OS !== 'android') {
    return; // iOS permission is prompted by Geolocation itself via Info.plist
  }
  const granted = await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION, {
    title: 'Location permission',
    message: 'MSP Field records your location when you check in, log a visit, or share your location.',
    buttonPositive: 'Allow',
    buttonNegative: 'Deny',
  });
  if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
    throw new LocationError('Location permission denied. Enable it in Settings to attach your position.');
  }
}

/**
 * Ask for foreground location permission and return the current fix.
 *
 * On-demand only (no background tracking): called at check-in/out, per visit,
 * and the manual "share location" action. Rejects with LocationError carrying a
 * user-facing message the caller can surface.
 */
export function getCoords(): Promise<Coords> {
  return ensurePermission().then(
    () =>
      new Promise<Coords>((resolve, reject) => {
        Geolocation.getCurrentPosition(
          (pos) =>
            resolve({
              lat: pos.coords.latitude,
              lng: pos.coords.longitude,
              accuracy: pos.coords.accuracy ?? undefined,
            }),
          (err) => reject(new LocationError(err.message || 'Could not get your location.')),
          { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 },
        );
      }),
  );
}

/** Like getCoords but resolves to null instead of throwing — for optional coords. */
export async function tryGetCoords(): Promise<Coords | null> {
  try {
    return await getCoords();
  } catch {
    return null;
  }
}
