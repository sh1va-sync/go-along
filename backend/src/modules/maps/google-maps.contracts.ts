import { z } from 'zod';

export const coordinateSchema = z.strictObject({
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
});
const placeId = z.string().min(1).max(1024).regex(/^[A-Za-z0-9_-]+$/);
const token = z.uuidv4();
const regionCode = z.string().regex(/^[A-Za-z]{2}$/).optional();
const languageCode = z.string().max(35).regex(/^[A-Za-z]{2,3}(?:-[A-Za-z0-9]{2,8})*$/).optional();

export const autocompleteSchema = z.strictObject({
  input: z.string().trim().min(2).max(200),
  sessionToken: token,
  regionCode,
  languageCode,
  locationBias: z.strictObject({
    center: coordinateSchema,
    radiusMeters: z.number().positive().max(50_000),
  }).optional(),
});
export const detailsSchema = z.strictObject({
  placeId,
  sessionToken: token.optional(),
  regionCode,
  languageCode,
});
export const geocodeSchema = z.strictObject({
  address: z.string().trim().min(2).max(250).refine((value) => value !== '..'),
  regionCode,
  languageCode,
});
export const reverseGeocodeSchema = z.strictObject({
  location: coordinateSchema,
  regionCode,
  languageCode,
});

const waypointSchema = z.union([
  z.strictObject({ placeId }),
  z.strictObject({ location: coordinateSchema }),
]);
export const routeSchema = z.strictObject({
  origin: waypointSchema,
  destination: waypointSchema,
  intermediates: z.array(waypointSchema).max(10).default([]),
  computeAlternatives: z.boolean().default(true),
});

export type Coordinate = z.infer<typeof coordinateSchema>;
export type AutocompleteInput = z.input<typeof autocompleteSchema>;
export type DetailsInput = z.input<typeof detailsSchema>;
export type GeocodeInput = z.input<typeof geocodeSchema>;
export type ReverseGeocodeInput = z.input<typeof reverseGeocodeSchema>;
export type RouteInput = z.input<typeof routeSchema>;
export type Waypoint = z.infer<typeof waypointSchema>;

export interface PlaceSuggestion {
  placeId: string;
  text: string;
  mainText: string;
  secondaryText: string | null;
}
export interface PlaceLocation {
  placeId: string;
  formattedAddress: string;
  location: Coordinate;
}
export interface RoutePreview {
  distanceMeters: number;
  durationSeconds: number;
  encodedPolyline: string;
}
export interface ProviderAttribution {
  provider: string;
  providerUri: string | null;
}

/** Google content is for the current interaction, including geometry and display metadata.
 * Only exempt identifiers (place IDs) can be extracted for durable storage. */
export interface GooglePreview<T> {
  provider: 'google-maps';
  persistence: 'preview-only';
  attribution: {
    label: 'Google Maps';
    thirdParty: ProviderAttribution[];
    copyrightNotice?: string;
  };
  data: T;
}
