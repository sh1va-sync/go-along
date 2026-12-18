import 'reflect-metadata';
import { ConsoleLogger, ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import helmet from 'helmet';
import type { INestApplication } from '@nestjs/common';
import { AppModule } from './app.module';
import { ApiExceptionFilter } from './common/filters/api-exception.filter';
import type { Environment } from './config/environment';

export async function createApp(): Promise<INestApplication> {
  const app = await NestFactory.create(AppModule, {
    logger: new ConsoleLogger({
      json: true,
      redact: ['password', 'authorization', 'token', 'secret'],
    }),
  });
  const config = app.get(ConfigService<Environment, true>);
  app.use(helmet());
  app.enableCors({
    origin: config.getOrThrow('CORS_ORIGINS', { infer: true }),
    credentials: true,
  });
  app.setGlobalPrefix('api/v1');
  app.useGlobalPipes(new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
    transformOptions: { enableImplicitConversion: false },
  }));
  app.useGlobalFilters(new ApiExceptionFilter());

  if (config.getOrThrow('SWAGGER_ENABLED', { infer: true })) {
    const document = SwaggerModule.createDocument(app, new DocumentBuilder()
      .setTitle('goAlong API')
      .setDescription('goAlong backend contracts')
      .setVersion('1.0')
      .addBearerAuth()
      .build());
    SwaggerModule.setup('api/docs', app, document);
  }
  return app;
}

async function bootstrap(): Promise<void> {
  const app = await createApp();
  const config = app.get(ConfigService<Environment, true>);
  const port = config.getOrThrow('PORT', { infer: true });
  const host = config.getOrThrow('HOST', { infer: true });
  await app.listen(port, host);
}

if (require.main === module) {
  bootstrap().catch(() => {
    process.stderr.write(JSON.stringify({ level: 'error', message: 'Backend startup failed' }) + '\n');
    process.exitCode = 1;
  });
}
