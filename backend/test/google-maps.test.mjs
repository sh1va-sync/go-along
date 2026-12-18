import assert from 'node:assert/strict';
import test from 'node:test';
import { GoogleMapsProvider, MapsProviderError } from '../dist/modules/maps/google-maps.provider.js';

// Synthetic fixtures only. No test makes a network call or uses a real credential.
const key = 'AIza' + 'a'.repeat(35);
const token = '40468871-2b4c-4c0c-9956-3748288b49de';
const point = { latitude: 17.38, longitude: 78.47 };
const destination = { latitude: 17.41, longitude: 78.42 };
const json = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json' } });
const quotas = { autocomplete: 20, details: 20, routes: 20, geocoding: 20 };
const failure = (code) => (error) => error instanceof MapsProviderError && error.code === code && !error.message.includes(key);

function fixture(responses, limits = quotas, now = () => 0) {
  const calls = [];
  const provider = new GoogleMapsProvider(key, limits, async (url, init) => {
    calls.push({ url, init });
    assert.equal(init.headers['X-Goog-Api-Key'], key);
    assert.notEqual(init.headers['X-Goog-FieldMask'], '*');
    assert.ok(init.signal instanceof AbortSignal);
    assert.equal(init.redirect, 'error');
    assert.ok(!url.includes(key));
    if (!responses.length) assert.fail('Unexpected provider request');
    const response = responses.shift();
    if (response instanceof Error) throw response;
    return response;
  }, now);
  return { provider, calls };
}

test('Places New autocomplete and details use the same session token, minimal fields and Google attribution', async () => {
  const { provider, calls } = fixture([
    json({ suggestions: [{ placePrediction: {
      placeId: 'fixture-place', text: { text: 'Fixture city, IN' },
      structuredFormat: { mainText: { text: 'Fixture city' }, secondaryText: { text: 'IN' } },
    } }] }),
    json({ id: 'fixture-place', formattedAddress: 'Synthetic address', location: point,
      attributions: [{ provider: 'Fixture attribution', providerUri: 'https://example.com/credits' },
        { provider: 'Other attribution', providerUri: 'javascript:alert(1)' }],
      unusedField: 'provider fixture',
    }),
  ]);
  const suggestions = await provider.autocomplete({
    input: ' Fixture city ', sessionToken: token, regionCode: 'in', languageCode: 'en-IN',
    locationBias: { center: point, radiusMeters: 5000 },
  });
  assert.deepEqual(suggestions, {
    provider: 'google-maps', persistence: 'preview-only',
    attribution: { label: 'Google Maps', thirdParty: [] },
    data: [{ placeId: 'fixture-place', text: 'Fixture city, IN', mainText: 'Fixture city', secondaryText: 'IN' }],
  });
  const details = await provider.placeDetails({ placeId: 'fixture-place', sessionToken: token });
  assert.equal(calls[0].url, 'https://places.googleapis.com/v1/places:autocomplete');
  assert.equal(calls[0].init.method, 'POST');
  assert.deepEqual(JSON.parse(calls[0].init.body), {
    input: 'Fixture city', sessionToken: token, regionCode: 'IN', languageCode: 'en-IN',
    locationBias: { circle: { center: point, radius: 5000 } },
  });
  const url = new URL(calls[1].url);
  assert.equal(url.pathname, '/v1/places/fixture-place');
  assert.equal(url.searchParams.get('sessionToken'), token);
  assert.equal(calls[1].init.method, 'GET');
  assert.equal(calls[1].init.headers['X-Goog-FieldMask'], 'id,formattedAddress,location,attributions');
  assert.deepEqual(details.data, { placeId: 'fixture-place', formattedAddress: 'Synthetic address', location: point });
  assert.deepEqual(details.attribution.thirdParty, [
    { provider: 'Fixture attribution', providerUri: 'https://example.com/credits' },
    { provider: 'Other attribution', providerUri: null },
  ]);
});

test('Geocoding v4 uses safe URL encoding, latitude-longitude order and shared result format', async () => {
  const result = { placeId: 'fixture-place', formattedAddress: 'Fixture address', location: point };
  const { provider, calls } = fixture([json({ results: [result] }), json({ results: [result] }), json({})]);
  assert.deepEqual((await provider.geocode({ address: '7/1 A + B #2', regionCode: 'in' })).data, [result]);
  assert.equal(calls[0].url, 'https://geocode.googleapis.com/v4/geocode/address/7%2F1%20A%20%2B%20B%20%232?regionCode=IN');
  assert.deepEqual((await provider.reverseGeocode({ location: point })).data, [result]);
  assert.equal(new URL(calls[1].url).pathname, '/v4/geocode/location/17.38,78.47');
  assert.equal(calls[1].init.headers['X-Goog-FieldMask'], 'results.placeId,results.formattedAddress,results.location');
  assert.deepEqual((await provider.geocode({ address: 'No result fixture' })).data, []);
});

test('Routes requests ordered waypoints, limits alternatives to trips without stops and tags preview-only data', async () => {
  const route = { distanceMeters: 1234, duration: '12.5s', polyline: { encodedPolyline: 'synthetic-polyline' } };
  const { provider, calls } = fixture([json({ routes: [route] }), json({ routes: [route] }), json({})]);
  const origin = { placeId: 'fixture-origin' };
  const end = { location: destination };
  const stops = [{ location: point }, { placeId: 'fixture-stop' }];
  const result = await provider.computeRoutes({ origin, destination: end, intermediates: stops });
  assert.deepEqual(result.data, {
    alternativesRequested: false,
    routes: [{ distanceMeters: 1234, durationSeconds: 12.5, encodedPolyline: 'synthetic-polyline' }],
  });
  assert.equal(result.persistence, 'preview-only');
  assert.match(result.attribution.copyrightNotice, /^Powered by Google, ©\d{4} Google$/);
  assert.equal(calls[0].url, 'https://routes.googleapis.com/directions/v2:computeRoutes');
  assert.deepEqual(JSON.parse(calls[0].init.body), {
    origin, destination: { location: { latLng: destination } },
    intermediates: [{ location: { latLng: point } }, { placeId: 'fixture-stop' }],
    travelMode: 'DRIVE', routingPreference: 'TRAFFIC_UNAWARE', computeAlternativeRoutes: false,
    polylineEncoding: 'ENCODED_POLYLINE', polylineQuality: 'OVERVIEW',
  });
  const direct = await provider.computeRoutes({ origin, destination: end });
  assert.equal(direct.data.alternativesRequested, true);
  assert.equal(JSON.parse(calls[1].init.body).computeAlternativeRoutes, true);
  assert.deepEqual((await provider.computeRoutes({ origin, destination: end })).data.routes, []);
});

test('missing credentials and invalid input fail before a provider call', async () => {
  const unavailable = new GoogleMapsProvider(undefined, quotas, async () => assert.fail('Unexpected network call'));
  const { provider, calls } = fixture([]);
  assert.equal(unavailable.isConfigured(), false);
  await assert.rejects(unavailable.autocomplete({ input: 'Fixture', sessionToken: token }), failure('NOT_CONFIGURED'));
  await assert.rejects(provider.autocomplete({ input: 'a', sessionToken: token }), failure('INVALID_REQUEST'));
  await assert.rejects(provider.autocomplete({ input: 'Fixture', sessionToken: 'bad' }), failure('INVALID_REQUEST'));
  await assert.rejects(provider.reverseGeocode({ location: { latitude: 91, longitude: 1 } }), failure('INVALID_REQUEST'));
  await assert.rejects(provider.computeRoutes({
    origin: { location: point }, destination: { location: destination },
    intermediates: Array.from({ length: 11 }, () => ({ location: point })),
  }), failure('INVALID_REQUEST'));
  await assert.rejects(provider.placeDetails({ placeId: 'a/b' }), failure('INVALID_REQUEST'));
  await assert.rejects(provider.geocode({ address: '..' }), failure('INVALID_REQUEST'));
  assert.equal(calls.length, 0);
});

test('provider failures, malformed payloads and network errors have sanitized codes and no retries', async () => {
  const { provider, calls } = fixture([
    json({ error: { message: key } }, 403), json({ error: { message: key } }, 429),
    json({}, 404), json({}, 400), json({}, 503),
    new Error('network failure ' + key), new Response('not JSON', { status: 200 }),
    json({ suggestions: [{ placePrediction: { placeId: 'broken' } }] }),
  ]);
  const request = () => provider.autocomplete({ input: 'Fixture', sessionToken: token });
  for (const code of ['PROVIDER_DENIED', 'QUOTA_EXCEEDED', 'NOT_FOUND', 'PROVIDER_REJECTED',
    'PROVIDER_UNAVAILABLE', 'PROVIDER_UNAVAILABLE', 'INVALID_RESPONSE', 'INVALID_RESPONSE']) {
    await assert.rejects(request(), failure(code));
  }
  assert.equal(calls.length, 8);
});

test('local minute limits cover successful and failed attempts and share the geocoding budget', async () => {
  let now = 0;
  const { provider, calls } = fixture([json({}, 429), json({}), json({})], { ...quotas, geocoding: 1 }, () => now);
  await assert.rejects(provider.geocode({ address: 'Fixture' }), failure('QUOTA_EXCEEDED'));
  await assert.rejects(provider.reverseGeocode({ location: point }), failure('QUOTA_EXCEEDED'));
  assert.equal(calls.length, 1);
  await provider.autocomplete({ input: 'Fixture', sessionToken: token });
  now = 60_000;
  await provider.reverseGeocode({ location: point });
  assert.equal(calls.length, 3);
});
