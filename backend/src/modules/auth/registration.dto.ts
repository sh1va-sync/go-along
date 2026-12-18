import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import type { TransformFnParams } from 'class-transformer';
import { IsEmail, IsString, Matches, MaxLength, MinLength } from 'class-validator';

export class RegisterDto {
  @ApiProperty({ example: 'traveller@example.com', maxLength: 254 })
  @Transform(({ value }: TransformFnParams): unknown => typeof value === 'string' ? value.trim().toLowerCase() : value)
  @IsString()
  @MaxLength(254)
  @Matches(/^[\x21-\x7e]+$/, { message: 'email must use visible ASCII characters' })
  @IsEmail({ allow_utf8_local_part: false, require_tld: true })
  email!: string;

  @ApiProperty({ minLength: 12, maxLength: 128, writeOnly: true })
  @IsString()
  @MinLength(12)
  @MaxLength(128)
  password!: string;

  @ApiProperty({ example: 'Asha Rao', minLength: 2, maxLength: 100 })
  @Transform(({ value }: TransformFnParams): unknown => typeof value === 'string' ? value.trim().replace(/\s+/g, ' ') : value)
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  @Matches(/^[^\x00-\x1f\x7f]+$/, { message: 'fullName must not contain control characters' })
  fullName!: string;
}

export class RegisterResponseDto {
  @ApiProperty({ format: 'uuid' })
  id!: string;

  @ApiProperty({ example: 'traveller@example.com' })
  email!: string;

  @ApiProperty({ example: 'Asha Rao' })
  fullName!: string;

  @ApiProperty({ example: false })
  emailVerified!: boolean;

  @ApiProperty({ type: String, format: 'date-time' })
  createdAt!: string;
}
