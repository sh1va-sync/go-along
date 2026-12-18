import { Body, Controller, HttpCode, Post, ServiceUnavailableException } from '@nestjs/common';
import { ApiAcceptedResponse, ApiNoContentResponse, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { RecoveryEmailDto, RecoveryTokenDto, ResetPasswordDto } from './recovery.dto';
import { RecoveryService } from './recovery.service';

@ApiTags('auth')
@Controller('auth')
export class RecoveryController {
  constructor(private readonly recovery: RecoveryService) {}

  @Post('resend-verification')
  @HttpCode(202)
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @ApiAcceptedResponse({ description: 'Request accepted for processing' })
  resend(@Body() body: RecoveryEmailDto): void {
    if (!this.recovery.enqueue(body.email, 'email_verification')) throw new ServiceUnavailableException();
  }

  @Post('forgot-password')
  @HttpCode(202)
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @ApiAcceptedResponse({ description: 'Request accepted for processing' })
  forgot(@Body() body: RecoveryEmailDto): void {
    if (!this.recovery.enqueue(body.email, 'password_reset')) throw new ServiceUnavailableException();
  }

  @Post('verify-email')
  @HttpCode(204)
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @ApiNoContentResponse()
  verify(@Body() body: RecoveryTokenDto): Promise<void> {
    return this.recovery.verify(body.token);
  }

  @Post('reset-password')
  @HttpCode(204)
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @ApiNoContentResponse()
  reset(@Body() body: ResetPasswordDto): Promise<void> {
    return this.recovery.reset(body.token, body.password);
  }
}
