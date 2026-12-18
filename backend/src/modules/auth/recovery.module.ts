import { Module } from '@nestjs/common';
import { RecoveryController } from './recovery.controller';
import { RecoveryMail, ResendRecoveryMail } from './recovery-mail';
import { RecoveryService } from './recovery.service';

@Module({
  controllers: [RecoveryController],
  providers: [RecoveryService, { provide: RecoveryMail, useClass: ResendRecoveryMail }],
  exports: [RecoveryService],
})
export class RecoveryModule {}
