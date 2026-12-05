import type {LatLngPoint} from '../types';

export function getDistanceMeters(a: LatLngPoint, b: LatLngPoint): number {
  const R = 6371000;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);

  const sinDLat = Math.sin(dLat / 2);
  const sinDLng = Math.sin(dLng / 2);
  const h =
    sinDLat * sinDLat + Math.cos(lat1) * Math.cos(lat2) * sinDLng * sinDLng;
  return 2 * R * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

export function formatDistance(
  meters: number | undefined,
  unitMeters: string,
  unitKilometers: string
): string {
  if (meters == null || !Number.isFinite(meters)) return '—';
  if (meters < 1000) {
    return `${Math.round(meters)} ${unitMeters}`;
  }
  return `${(meters / 1000).toFixed(1)} ${unitKilometers}`;
}

export function formatDuration(millis: number, unitMinutes: string): string {
  const mins = Math.max(1, Math.round(millis / 60000));
  return `${mins} ${unitMinutes}`;
}

export function formatCoords(point: LatLngPoint): string {
  return `${point.lat.toFixed(5)}, ${point.lng.toFixed(5)}`;
}

export function isWithinUzbekistanBounds(point: LatLngPoint): boolean {
  return (
    point.lat >= 37.0 &&
    point.lat <= 45.7 &&
    point.lng >= 55.9 &&
    point.lng <= 73.3
  );
}

export function parseLatLngInput(raw: string): LatLngPoint | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  // Match "@lat,lng" in Google Maps URLs or plain "lat, lng" / "lat lng"
  const match = trimmed.match(
    /(?:@|[?&]q=)?(-?\d{1,2}\.\d{3,8})\s*[,\s]\s*(-?\d{1,3}\.\d{3,8})/
  );
  if (!match) return null;

  const lat = Number(match[1]);
  const lng = Number(match[2]);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  if (lat < -90 || lat > 90 || lng < -180 || lng > 180) return null;
  return {lat, lng};
}
