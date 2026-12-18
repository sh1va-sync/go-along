import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { ApiBadRequestResponse, ApiConflictResponse, ApiCreatedResponse, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { RegisterDto, RegisterResponseDto } from './registration.dto';
import { RegistrationService } from './registration.service';
import { RecoveryService } from './recovery.service';

@ApiTags('auth')
@Controller('auth')
export class RegistrationController {
  constructor(private readonly registration: RegistrationService, private readonly recovery: RecoveryService) {}

  @Post('register')
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @HttpCode(HttpStatus.CREATED)
  @ApiCreatedResponse({ type: RegisterResponseDto })
  @ApiBadRequestResponse({ description: 'Invalid registration data' })
  @ApiConflictResponse({ description: 'Account already exists' })
  async register(@Body() body: RegisterDto): Promise<RegisterResponseDto> {
    const account = await this.registration.register(body);
    this.recovery.enqueue(account.email, 'email_verification');
    return account;
  }
}
