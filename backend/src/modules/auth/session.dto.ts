import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsEmail, IsString, Matches, MaxLength, MinLength, ValidateIf } from 'class-validator';

export const refreshPattern = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}\.[A-Za-z0-9_-]{43}$/;

export class LoginDto {
  @ApiProperty()
  @Transform(({ value }): unknown => typeof value === 'string' ? value.trim().toLowerCase() : value)
  @IsEmail({ allow_utf8_local_part: false })
  @MaxLength(254)
  email!: string;

  @ApiProperty({ writeOnly: true })
  @IsString()
  @MinLength(1)
  @MaxLength(128)
  password!: string;
}

export class RefreshDto {
  @ApiPropertyOptional({ writeOnly: true, description: 'Native clients only' })
  @ValidateIf((_body: unknown, value: unknown) => value !== undefined)
  @IsString()
  @Matches(refreshPattern)
  refreshToken?: string;
}

export class SessionResponseDto {
  @ApiProperty()
  accessToken!: string;

  @ApiProperty({ example: 300 })
  expiresIn!: number;

  @ApiPropertyOptional({ description: 'Returned to native clients only' })
  refreshToken?: string;
}

export class ActiveSessionDto {
  @ApiProperty({ format: 'uuid' })
  id!: string;
  @ApiProperty({ enum: ['unknown', 'web', 'native'] })
  clientType!: 'unknown' | 'web' | 'native';
  @ApiProperty({ format: 'date-time' })
  createdAt!: string;
  @ApiProperty({ format: 'date-time' })
  lastRefreshedAt!: string;
  @ApiProperty({ format: 'date-time' })
  expiresAt!: string;
  @ApiProperty()
  current!: boolean;
}

export class ActiveSessionPageDto {
  @ApiProperty({ type: [ActiveSessionDto] })
  items!: ActiveSessionDto[];
  @ApiPropertyOptional({ type: Number })
  nextOffset?: number;
}
