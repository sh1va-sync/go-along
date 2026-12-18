import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { TypeOrmModule } from '@nestjs/typeorm';
import type { Environment } from './config/environment';
import { validateEnvironment } from './config/environment';
import { dataSourceOptions } from './database/data-source';
import { RegistrationModule } from './modules/auth/registration.module';
import { SessionModule } from './modules/auth/session.module';
import { HealthModule } from './modules/health/health.module';
import { ProfileModule } from './modules/profiles/profile.module';
import { VehicleModule } from './modules/vehicles/vehicle.module';
import { MapsModule } from './modules/maps/maps.module';

function getEnvironment(config: ConfigService<Environment, true>): Environment {
  return {
    NODE_ENV: config.getOrThrow('NODE_ENV', { infer: true }),
    PORT: config.getOrThrow('PORT', { infer: true }),
    HOST: config.getOrThrow('HOST', { infer: true }),
    DB_HOST: config.getOrThrow('DB_HOST', { infer: true }),
    DB_PORT: config.getOrThrow('DB_PORT', { infer: true }),
    DB_NAME: config.getOrThrow('DB_NAME', { infer: true }),
    DB_USER: config.getOrThrow('DB_USER', { infer: true }),
    DB_PASSWORD: config.getOrThrow('DB_PASSWORD', { infer: true }),
    CORS_ORIGINS: config.getOrThrow('CORS_ORIGINS', { infer: true }),
    SWAGGER_ENABLED: config.getOrThrow('SWAGGER_ENABLED', { infer: true }),
    THROTTLE_LIMIT: config.getOrThrow('THROTTLE_LIMIT', { infer: true }),
    THROTTLE_TTL_MS: config.getOrThrow('THROTTLE_TTL_MS', { infer: true }),
  };
}

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      cache: true,
      envFilePath: '.env',
      validate: validateEnvironment,
    }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService<Environment, true>) => ({
        ...dataSourceOptions(getEnvironment(config)),
        retryAttempts: 2,
        retryDelay: 1000,
      }),
    }),
    ThrottlerModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService<Environment, true>) => [{
        ttl: config.getOrThrow('THROTTLE_TTL_MS', { infer: true }),
        limit: config.getOrThrow('THROTTLE_LIMIT', { infer: true }),
      }],
    }),
    HealthModule,
    RegistrationModule,
    SessionModule,
    ProfileModule,
    VehicleModule,
    MapsModule,
  ],
  providers: [{ provide: APP_GUARD, useClass: ThrottlerGuard }],
})
export class AppModule {}
