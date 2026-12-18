import { ApiProperty } from '@nestjs/swagger';
import { IsString, MaxLength, MinLength } from 'class-validator';

export class RequestDeletionDto {
  @ApiProperty({ writeOnly: true })
  @IsString() @MinLength(1) @MaxLength(128)
  password!: string;
}

export class DeletionStatusDto {
  @ApiProperty({ enum: ['none', 'pending', 'cancelled'] })
  status!: 'none' | 'pending' | 'cancelled';
  @ApiProperty({ type: String, nullable: true, format: 'date-time' })
  requestedAt!: string | null;
  @ApiProperty({ type: String, nullable: true, format: 'date-time' })
  cancelledAt!: string | null;
}
