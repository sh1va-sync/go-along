import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import type { TransformFnParams } from 'class-transformer';
import { IsBoolean, IsOptional, IsString, Matches, MaxLength, MinLength, NotContains, ValidateIf } from 'class-validator';

const trim = ({ value }: TransformFnParams): unknown => typeof value === 'string' ? value.trim() : value;
const normalizeName = ({ value }: TransformFnParams): unknown =>
  typeof value === 'string' ? value.trim().replace(/\s+/gu, ' ') : value;
const supplied = (_object: unknown, value: unknown) => value !== undefined;
const phonePattern = /^\+[1-9]\d{6,14}$/;
const singleLine = /^[^\p{Cc}\p{Cf}]+$/u;

export class UpdateProfileDto {
  @ApiPropertyOptional({ minLength: 2, maxLength: 100 })
  @ValidateIf(supplied) @Transform(normalizeName) @IsString() @MinLength(2) @MaxLength(100) @Matches(singleLine)
  fullName?: string;

  @ApiPropertyOptional({ type: String, nullable: true, maxLength: 50 })
  @IsOptional() @Transform(trim) @IsString() @MaxLength(50) @Matches(singleLine)
  displayName?: string | null;

  @ApiPropertyOptional({ type: String, nullable: true, example: '+919876543210' })
  @IsOptional() @IsString() @Matches(phonePattern)
  phone?: string | null;

  @ApiPropertyOptional({ type: String, nullable: true, maxLength: 500 })
  @IsOptional() @Transform(trim) @IsString() @MaxLength(500) @NotContains('\0')
  biography?: string | null;

  @ApiPropertyOptional({ type: String, nullable: true, maxLength: 100 })
  @IsOptional() @Transform(trim) @IsString() @MaxLength(100) @Matches(singleLine)
  homeCity?: string | null;

  @ApiPropertyOptional({ type: String, nullable: true, example: 'en-IN' })
  @IsOptional() @IsString() @Matches(/^[a-zA-Z]{2,3}(?:-[A-Za-z0-9]{2,8}){0,3}$/)
  preferredLanguage?: string | null;
}

export class UpdatePreferencesDto {
  @ApiPropertyOptional()
  @ValidateIf(supplied) @IsBoolean()
  publicProfile?: boolean;

  @ApiPropertyOptional()
  @ValidateIf(supplied) @IsBoolean()
  emailNotifications?: boolean;

  @ApiPropertyOptional()
  @ValidateIf(supplied) @IsBoolean()
  pushNotifications?: boolean;
}

export class PreferencesDto {
  @ApiProperty()
  publicProfile!: boolean;
  @ApiProperty()
  emailNotifications!: boolean;
  @ApiProperty()
  pushNotifications!: boolean;
}

export class EmergencyContactInputDto {
  @ApiProperty({ maxLength: 100 })
  @Transform(trim) @IsString() @MaxLength(100) @Matches(singleLine)
  name!: string;
  @ApiProperty({ example: '+919876543210' })
  @IsString() @Matches(phonePattern)
  phone!: string;
  @ApiProperty({ maxLength: 50 })
  @Transform(trim) @IsString() @MaxLength(50) @Matches(singleLine)
  relationship!: string;
}

export class EmergencyContactDto extends EmergencyContactInputDto {
  @ApiProperty({ format: 'uuid' })
  id!: string;
}

export class PublicProfileDto {
  @ApiProperty({ format: 'uuid' })
  id!: string;
  @ApiProperty()
  displayName!: string;
  @ApiProperty({ type: String, nullable: true })
  biography!: string | null;
  @ApiProperty({ type: String, nullable: true })
  photoUrl!: string | null;
  @ApiProperty({ format: 'date-time' })
  memberSince!: string;
  @ApiProperty()
  emailVerified!: boolean;
}

export class PrivateProfileDto extends PublicProfileDto {
  @ApiProperty({ type: String, nullable: true })
  customDisplayName!: string | null;
  @ApiProperty()
  fullName!: string;
  @ApiProperty()
  email!: string;
  @ApiProperty({ type: String, nullable: true })
  phone!: string | null;
  @ApiProperty({ type: String, nullable: true })
  homeCity!: string | null;
  @ApiProperty({ type: String, nullable: true })
  preferredLanguage!: string | null;
  @ApiProperty()
  profileComplete!: boolean;
  @ApiProperty({ type: PreferencesDto })
  preferences!: PreferencesDto;
}
