/** Coarse itinerary helpers only—not an ephemeris and never for navigation or safety. */
const radians = (degrees: number) => degrees * Math.PI / 180;
const degrees = (radiansValue: number) => radiansValue * 180 / Math.PI;
const normalize = (value: number) => ((value % 360) + 360) % 360;
export function approximateMoon(date: Date) {
  if (!Number.isFinite(date.getTime())) throw new RangeError("Invalid date");
  const cycleDays = 29.53058867; const referenceNewMoon = Date.UTC(2000, 0, 6, 18, 14);
  const ageDays = ((date.getTime() - referenceNewMoon) / 86_400_000 % cycleDays + cycleDays) % cycleDays;
  return Object.freeze({ ageDays, illuminatedFraction: (1 - Math.cos(2 * Math.PI * ageDays / cycleDays)) / 2 });
}
/** NOAA-style solar crossing approximation. `date` selects its UTC calendar day; null means no crossing. */
export function approximateSolarCrossing(date: Date, latitude: number, longitude: number, altitudeDegrees = -18): { dawn: Date; dusk: Date } | null {
  if (!Number.isFinite(date.getTime()) || !Number.isFinite(latitude) || Math.abs(latitude) > 90 || !Number.isFinite(longitude) || longitude < -180 || longitude > 180 || !Number.isFinite(altitudeDegrees)) throw new RangeError("Invalid solar-crossing input");
  // Select the mean-solar cycle from UTC noon, avoiding the half-day ambiguity at UTC midnight.
  // East longitudes advance the cycle selector and subtract from UTC transit time.
  const utcNoon = Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate(), 12);
  const daysSinceJ2000Noon = (utcNoon - Date.UTC(2000, 0, 1, 12)) / 86_400_000;
  const cycle = Math.round(daysSinceJ2000Noon - .0009 + longitude / 360);
  const approximateNoon = 2451545.0009 - longitude / 360 + cycle;
  const meanAnomaly = normalize(357.5291 + .98560028 * (approximateNoon - 2451545));
  const center = 1.9148 * Math.sin(radians(meanAnomaly)) + .02 * Math.sin(radians(2 * meanAnomaly)) + .0003 * Math.sin(radians(3 * meanAnomaly));
  const eclipticLongitude = normalize(meanAnomaly + center + 282.9372);
  const transit = approximateNoon + .0053 * Math.sin(radians(meanAnomaly)) - .0069 * Math.sin(radians(2 * eclipticLongitude));
  const declination = Math.asin(Math.sin(radians(eclipticLongitude)) * Math.sin(radians(23.44)));
  const cosineHourAngle = (Math.sin(radians(altitudeDegrees)) - Math.sin(radians(latitude)) * Math.sin(declination)) / (Math.cos(radians(latitude)) * Math.cos(declination));
  if (cosineHourAngle < -1 || cosineHourAngle > 1) return null;
  const offset = degrees(Math.acos(cosineHourAngle)) / 360;
  const fromJulian = (julian: number) => new Date((julian - 2440587.5) * 86_400_000);
  return { dawn: fromJulian(transit - offset), dusk: fromJulian(transit + offset) };
}
