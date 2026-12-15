import { Injectable, ServiceUnavailableException } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { ReadinessDto } from './health.dto';

@Injectable()
export class HealthService {
  constructor(@InjectDataSource() private readonly dataSource: DataSource) {}

  async readiness(): Promise<ReadinessDto> {
    try {
      if (!this.dataSource.isInitialized) {
        throw new Error('DataSource not initialized');
      }
      const rows = await this.dataSource.query(
        "SELECT EXISTS (SELECT 1 FROM pg_extension WHERE extname = 'postgis') AS enabled",
      ) as Array<{ enabled: boolean }>;
      if (rows[0]?.enabled !== true) {
        throw new Error('PostGIS not installed');
      }
      return { status: 'ok', database: 'up', postgis: 'enabled' };
    } catch {
      throw new ServiceUnavailableException('Service not ready');
    }
  }
}
