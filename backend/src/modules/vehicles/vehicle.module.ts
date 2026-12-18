import { Module } from '@nestjs/common';
import { SessionModule } from '../auth/session.module';
import { VehicleController } from './vehicle.controller';
import { VehicleService } from './vehicle.service';

@Module({
  imports: [SessionModule],
  controllers: [VehicleController],
  providers: [VehicleService],
})
export class VehicleModule {}
