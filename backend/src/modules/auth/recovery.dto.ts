import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsEmail, IsString, Matches, MaxLength, MinLength } from 'class-validator';

export class RecoveryEmailDto {
  @ApiProperty()
  @Transform(({ value }): unknown => typeof value === 'string' ? value.trim().toLowerCase() : value)
  @IsEmail({ allow_utf8_local_part: false })
  @MaxLength(254)
  email!: string;
}

export class RecoveryTokenDto {
  @ApiProperty({ writeOnly: true })
  @IsString()
  @Matches(/^[A-Za-z0-9_-]{43}$/)
  token!: string;
}

export class ResetPasswordDto extends RecoveryTokenDto {
  @ApiProperty({ writeOnly: true, minLength: 12, maxLength: 128 })
  @IsString()
  @MinLength(12)
  @MaxLength(128)
  password!: string;
}
