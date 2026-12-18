import { z } from 'zod';

const location = z.object({
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
});
const text = z.object({ text: z.string().min(1) });
const placeId = z.string().min(1).max(1024).regex(/^[A-Za-z0-9_-]+$/);

export const autocompleteResponse = z.object({
  suggestions: z.array(z.object({
    placePrediction: z.object({
      placeId,
      text,
      structuredFormat: z.object({ mainText: text, secondaryText: text.optional() }).optional(),
    }),
  })).max(5).default([]),
});

export const detailsResponse = z.object({
  id: placeId,
  formattedAddress: z.string().min(1),
  location,
  attributions: z.array(z.object({
    provider: z.string().min(1),
    providerUri: z.string().optional(),
  })).default([]),
});

export const geocodeResponse = z.object({
  results: z.array(z.object({
    placeId,
    formattedAddress: z.string().min(1),
    location,
  })).default([]),
});

export const routesResponse = z.object({
  routes: z.array(z.object({
    distanceMeters: z.number().int().nonnegative(),
    duration: z.string().regex(/^\d+(?:\.\d{1,9})?s$/).refine((value) => Number.isFinite(Number(value.slice(0, -1)))),
    polyline: z.object({ encodedPolyline: z.string().min(1).max(1_000_000) }),
  })).max(3).default([]),
});
