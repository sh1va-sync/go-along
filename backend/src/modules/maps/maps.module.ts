import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Environment } from '../../config/environment';
import { defaultMapsQuotas, GoogleMapsProvider } from './google-maps.provider';

@Module({
  providers: [{
    provide: GoogleMapsProvider,
    inject: [ConfigService],
    useFactory: (config: ConfigService<Environment, true>) => new GoogleMapsProvider(
      config.get('NODE_ENV', { infer: true }) === 'test' ? undefined : config.get('GOOGLE_MAPS_SERVER_API_KEY', { infer: true }),
      {
        autocomplete: config.get('GOOGLE_MAPS_AUTOCOMPLETE_RPM', { infer: true }) ?? defaultMapsQuotas.autocomplete,
        details: config.get('GOOGLE_MAPS_DETAILS_RPM', { infer: true }) ?? defaultMapsQuotas.details,
        routes: config.get('GOOGLE_MAPS_ROUTES_RPM', { infer: true }) ?? defaultMapsQuotas.routes,
        geocoding: config.get('GOOGLE_MAPS_GEOCODING_RPM', { infer: true }) ?? defaultMapsQuotas.geocoding,
      },
    ),
  }],
  exports: [GoogleMapsProvider],
})
export class MapsModule {}
