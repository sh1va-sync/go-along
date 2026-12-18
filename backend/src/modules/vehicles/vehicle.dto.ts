import { PartialType, ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import type { TransformFnParams } from 'class-transformer';
import { IsBoolean, IsIn, IsInt, IsString, Matches, Max, MaxLength, Min } from 'class-validator';

const vehicleTypes = ['hatchback', 'sedan', 'suv', 'mpv', 'van', 'other'] as const;
const verificationStatuses = ['unverified', 'pending', 'verified', 'rejected'] as const;
const line = /^[^\p{Cc}\p{Cf}]+$/u;
const trim = ({ value }: TransformFnParams): unknown => typeof value === 'string' ? value.trim() : value;
const plate = ({ value }: TransformFnParams): unknown => {
  if (typeof value !== 'string') return value;
  const compact = value.trim().replace(/[ -]/g, '');
  return /^[A-Za-z0-9]+$/.test(compact) ? compact.toUpperCase() : compact;
};

export class VehicleInputDto {
  @ApiProperty({ maxLength: 60 })
  @Transform(trim) @IsString() @MaxLength(60) @Matches(line)
  manufacturer!: string;

  @ApiProperty({ maxLength: 60 })
  @Transform(trim) @IsString() @MaxLength(60) @Matches(line)
  model!: string;

  @ApiProperty({ minimum: 1886, description: 'At most next calendar year in UTC' })
  @IsInt() @Min(1886) @Max(9999)
  manufacturingYear!: number;

  @ApiProperty({ maxLength: 40 })
  @Transform(trim) @IsString() @MaxLength(40) @Matches(line)
  colour!: string;

  @ApiProperty({ example: 'TS09AB1234' })
  @Transform(plate) @IsString() @Matches(/^[A-Z0-9]{2,20}$/)
  registrationNumber!: string;

  @ApiProperty({ enum: vehicleTypes })
  @IsIn(vehicleTypes)
  vehicleType!: typeof vehicleTypes[number];

  @ApiProperty({ minimum: 1, maximum: 8, description: 'Passenger seats excluding the driver' })
  @IsInt() @Min(1) @Max(8)
  passengerCapacity!: number;

  @ApiProperty()
  @IsBoolean()
  airConditioning!: boolean;
}

export class UpdateVehicleDto extends PartialType(VehicleInputDto, { skipNullProperties: false }) {}

export class VehicleDto extends VehicleInputDto {
  @ApiProperty({ format: 'uuid' })
  id!: string;

  @ApiProperty()
  isDefault!: boolean;

  @ApiProperty({ enum: verificationStatuses })
  verificationStatus!: typeof verificationStatuses[number];

  @ApiProperty({ type: String, nullable: true, format: 'date-time' })
  photoUpdatedAt!: string | null;
}

export class VehicleListDto {
  @ApiProperty({ type: [VehicleDto] })
  items!: VehicleDto[];

  @ApiPropertyOptional({ type: Number, description: 'Offset for the next page, when available' })
  nextOffset?: number;
}
