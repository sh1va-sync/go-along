import { randomUUID } from 'node:crypto';
import { defaultMapsQuotas, GoogleMapsProvider, MapsProviderError } from '../dist/modules/maps/google-maps.provider.js';
import { validateEnvironment } from '../dist/config/environment.js';

// Manually invoked against Google. Uses public landmark inputs, no user location or account data.
const env = validateEnvironment(process.env);
const maps = new GoogleMapsProvider(env.GOOGLE_MAPS_SERVER_API_KEY, {
  autocomplete: env.GOOGLE_MAPS_AUTOCOMPLETE_RPM ?? defaultMapsQuotas.autocomplete,
  details: env.GOOGLE_MAPS_DETAILS_RPM ?? defaultMapsQuotas.details,
  routes: env.GOOGLE_MAPS_ROUTES_RPM ?? defaultMapsQuotas.routes,
  geocoding: env.GOOGLE_MAPS_GEOCODING_RPM ?? defaultMapsQuotas.geocoding,
});
if (!maps.isConfigured() || env.NODE_ENV === 'test') {
  throw new Error('Set a restricted server key in a non-test environment before running the live smoke check');
}

try {
  const sessionToken = randomUUID();
  const suggestions = await maps.autocomplete({ input: 'Hyderabad Charminar', sessionToken, regionCode: 'IN' });
  const first = suggestions.data[0];
  if (!first) throw new Error('Autocomplete returned no suggestions for the smoke input');
  const place = await maps.placeDetails({ placeId: first.placeId, sessionToken });
  const geocoded = await maps.geocode({ address: 'Golconda Fort, Hyderabad, India', regionCode: 'IN' });
  const destination = geocoded.data[0];
  if (!destination) throw new Error('Geocoding returned no place for the smoke input');
  const reversed = await maps.reverseGeocode({ location: destination.location, regionCode: 'IN' });
  if (!reversed.data.length) throw new Error('Reverse geocoding returned no result');
  const routes = await maps.computeRoutes({ origin: { placeId: place.data.placeId }, destination: { placeId: destination.placeId } });
  if (!routes.data.routes.length) throw new Error('Routes returned no route for the smoke input');
  console.log('Live Maps smoke passed: autocomplete, details, geocoding, reverse geocoding and route preview.');
} catch (error) {
  console.error(error instanceof MapsProviderError ? error.code : 'Live Maps smoke failed');
  process.exitCode = 1;
}
