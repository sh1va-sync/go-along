import type { z } from 'zod';
import {
  autocompleteSchema, detailsSchema, geocodeSchema, reverseGeocodeSchema, routeSchema,
} from './google-maps.contracts';
import type {
  AutocompleteInput, DetailsInput, GeocodeInput, GooglePreview, PlaceLocation, PlaceSuggestion,
  ProviderAttribution, ReverseGeocodeInput, RouteInput, RoutePreview, Waypoint,
} from './google-maps.contracts';
import { autocompleteResponse, detailsResponse, geocodeResponse, routesResponse } from './google-maps.responses';

type Operation = 'autocomplete' | 'details' | 'routes' | 'geocoding';
export type MapsQuotas = Record<Operation, number>;
export const defaultMapsQuotas: MapsQuotas = { autocomplete: 60, details: 30, routes: 20, geocoding: 30 };
export type MapsErrorCode =
  | 'NOT_CONFIGURED' | 'INVALID_REQUEST' | 'NOT_FOUND' | 'QUOTA_EXCEEDED'
  | 'PROVIDER_DENIED' | 'PROVIDER_REJECTED' | 'PROVIDER_UNAVAILABLE' | 'INVALID_RESPONSE';

export class MapsProviderError extends Error {
  constructor(readonly code: MapsErrorCode) {
    super('Google Maps provider: ' + code);
    this.name = 'MapsProviderError';
  }
}

function parseInput<T>(schema: z.ZodType<T>, input: unknown): T {
  const result = schema.safeParse(input);
  if (!result.success) throw new MapsProviderError('INVALID_REQUEST');
  return result.data;
}

function preview<T>(data: T, thirdParty: ProviderAttribution[] = [], copyrightNotice?: string): GooglePreview<T> {
  return {
    provider: 'google-maps', persistence: 'preview-only',
    attribution: { label: 'Google Maps', thirdParty, ...(copyrightNotice ? { copyrightNotice } : {}) },
    data,
  };
}

function waypoint(value: Waypoint) {
  return 'placeId' in value ? { placeId: value.placeId } : { location: { latLng: value.location } };
}

function regionalParams(input: { regionCode?: string; languageCode?: string }): URLSearchParams {
  const params = new URLSearchParams();
  if (input.regionCode) params.set('regionCode', input.regionCode.toUpperCase());
  if (input.languageCode) params.set('languageCode', input.languageCode);
  return params;
}

function attributionUri(value?: string): string | null {
  if (!value) return null;
  try {
    const url = new URL(value);
    return ['https:', 'http:'].includes(url.protocol) && !url.username && !url.password ? url.href : null;
  } catch {
    return null;
  }
}

function statusError(status: number): MapsProviderError {
  if (status === 429) return new MapsProviderError('QUOTA_EXCEEDED');
  if (status === 401 || status === 403) return new MapsProviderError('PROVIDER_DENIED');
  if (status === 404) return new MapsProviderError('NOT_FOUND');
  if (status >= 400 && status < 500) return new MapsProviderError('PROVIDER_REJECTED');
  return new MapsProviderError('PROVIDER_UNAVAILABLE');
}

/** Internal server adapter. The private key never crosses an API response boundary. */
export class GoogleMapsProvider {
  private readonly windows = new Map<Operation, { startedAt: number; count: number }>();

  constructor(
    private readonly apiKey: string | undefined,
    private readonly quotas: MapsQuotas = defaultMapsQuotas,
    private readonly transport: typeof fetch = fetch,
    private readonly now: () => number = () => performance.now(),
  ) {}

  isConfigured(): boolean {
    return Boolean(this.apiKey);
  }

  private consume(operation: Operation): void {
    const now = this.now();
    let window = this.windows.get(operation);
    if (!window || now - window.startedAt >= 60_000) {
      window = { startedAt: now, count: 0 };
      this.windows.set(operation, window);
    }
    if (window.count >= this.quotas[operation]) throw new MapsProviderError('QUOTA_EXCEEDED');
    window.count++;
  }

  private async request<T>(operation: Operation, url: string, mask: string, schema: z.ZodType<T>, body?: object): Promise<T> {
    if (!this.apiKey) throw new MapsProviderError('NOT_CONFIGURED');
    this.consume(operation);
    const signal = AbortSignal.timeout(10_000);
    try {
      const response = await this.transport(url, {
        method: body ? 'POST' : 'GET',
        headers: {
          Accept: 'application/json',
          'X-Goog-Api-Key': this.apiKey,
          'X-Goog-FieldMask': mask,
          ...(body ? { 'Content-Type': 'application/json' } : {}),
        },
        body: body ? JSON.stringify(body) : undefined,
        redirect: 'error', signal,
      });
      if (!response.ok) {
        await response.body?.cancel();
        throw statusError(response.status);
      }
      const raw: unknown = await response.json();
      const parsed = schema.safeParse(raw);
      if (!parsed.success) throw new MapsProviderError('INVALID_RESPONSE');
      return parsed.data;
    } catch (error) {
      if (error instanceof MapsProviderError) throw error;
      if (error instanceof SyntaxError) throw new MapsProviderError('INVALID_RESPONSE');
      // Network/timeout exceptions can contain the request URL and credentials.
      throw new MapsProviderError('PROVIDER_UNAVAILABLE');
    }
  }

  async autocomplete(raw: AutocompleteInput): Promise<GooglePreview<PlaceSuggestion[]>> {
    const input = parseInput(autocompleteSchema, raw);
    const response = await this.request('autocomplete', 'https://places.googleapis.com/v1/places:autocomplete',
      'suggestions.placePrediction.placeId,suggestions.placePrediction.text.text,suggestions.placePrediction.structuredFormat.mainText.text,suggestions.placePrediction.structuredFormat.secondaryText.text',
      autocompleteResponse, {
        input: input.input, sessionToken: input.sessionToken,
        ...(input.regionCode ? { regionCode: input.regionCode.toUpperCase() } : {}),
        ...(input.languageCode ? { languageCode: input.languageCode } : {}),
        ...(input.locationBias ? { locationBias: { circle: { center: input.locationBias.center, radius: input.locationBias.radiusMeters } } } : {}),
      });
    return preview(response.suggestions.map(({ placePrediction: p }) => ({
      placeId: p.placeId, text: p.text.text,
      mainText: p.structuredFormat?.mainText.text ?? p.text.text,
      secondaryText: p.structuredFormat?.secondaryText?.text ?? null,
    })));
  }

  async placeDetails(raw: DetailsInput): Promise<GooglePreview<PlaceLocation>> {
    const input = parseInput(detailsSchema, raw);
    const params = regionalParams(input);
    if (input.sessionToken) params.set('sessionToken', input.sessionToken);
    const response = await this.request('details',
      'https://places.googleapis.com/v1/places/' + encodeURIComponent(input.placeId) + '?' + params,
      'id,formattedAddress,location,attributions', detailsResponse);
    return preview({
      placeId: response.id, formattedAddress: response.formattedAddress, location: response.location,
    }, response.attributions.map((item) => ({ provider: item.provider, providerUri: attributionUri(item.providerUri) })));
  }

  async geocode(raw: GeocodeInput): Promise<GooglePreview<PlaceLocation[]>> {
    const input = parseInput(geocodeSchema, raw);
    let address: string;
    try {
      address = encodeURIComponent(input.address);
    } catch {
      throw new MapsProviderError('INVALID_REQUEST');
    }
    const url = 'https://geocode.googleapis.com/v4/geocode/address/' + address;
    return this.geocodeRequest(url, regionalParams(input));
  }

  async reverseGeocode(raw: ReverseGeocodeInput): Promise<GooglePreview<PlaceLocation[]>> {
    const input = parseInput(reverseGeocodeSchema, raw);
    const { latitude, longitude } = input.location;
    return this.geocodeRequest(`https://geocode.googleapis.com/v4/geocode/location/${latitude},${longitude}`, regionalParams(input));
  }

  private async geocodeRequest(url: string, params: URLSearchParams): Promise<GooglePreview<PlaceLocation[]>> {
    const response = await this.request('geocoding', url + '?' + params,
      'results.placeId,results.formattedAddress,results.location', geocodeResponse);
    return preview(response.results);
  }

  async computeRoutes(raw: RouteInput): Promise<GooglePreview<{ routes: RoutePreview[]; alternativesRequested: boolean }>> {
    const input = parseInput(routeSchema, raw);
    const alternativesRequested = input.computeAlternatives && input.intermediates.length === 0;
    const response = await this.request('routes', 'https://routes.googleapis.com/directions/v2:computeRoutes',
      'routes.distanceMeters,routes.duration,routes.polyline.encodedPolyline', routesResponse, {
        origin: waypoint(input.origin), destination: waypoint(input.destination),
        intermediates: input.intermediates.map(waypoint), travelMode: 'DRIVE',
        routingPreference: 'TRAFFIC_UNAWARE', computeAlternativeRoutes: alternativesRequested,
        polylineEncoding: 'ENCODED_POLYLINE', polylineQuality: 'OVERVIEW',
      });
    return preview({
      alternativesRequested,
      routes: response.routes.map((route) => ({
        distanceMeters: route.distanceMeters,
        durationSeconds: Number(route.duration.slice(0, -1)),
        encodedPolyline: route.polyline.encodedPolyline,
      })),
    }, [], `Powered by Google, ©${new Date().getUTCFullYear()} Google`);
  }
}
