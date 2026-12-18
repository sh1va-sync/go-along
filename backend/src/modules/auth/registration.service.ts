import { ConflictException, Injectable } from '@nestjs/common';
import argon2 from 'argon2';
import { QueryFailedError } from 'typeorm';
import type { RegisterDto, RegisterResponseDto } from './registration.dto';
import { RegistrationRepository } from './registration.repository';

@Injectable()
export class RegistrationService {
  constructor(private readonly registration: RegistrationRepository) {}

  async register(input: RegisterDto): Promise<RegisterResponseDto> {
    const passwordHash = await argon2.hash(input.password, { type: argon2.argon2id });
    try {
      const user = await this.registration.create(input.email, passwordHash, input.fullName);
      return {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        emailVerified: false,
        createdAt: user.createdAt.toISOString(),
      };
    } catch (error: unknown) {
      if (error instanceof QueryFailedError && error.driverError?.code === '23505' && error.driverError?.constraint === 'users_email_unique') {
        throw new ConflictException('Account already exists');
      }
      throw error;
    }
  }
}
