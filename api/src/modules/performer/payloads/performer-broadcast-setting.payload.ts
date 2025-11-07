import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsNumber, IsBoolean } from 'class-validator';

export class PerformerBroadcastSetting {
  @ApiProperty()
  @IsOptional()
  @IsNumber()
  maxParticipantsAllowed: number;

  @IsOptional()
  @IsNumber()
  peekInTimeLimit: number;

  @IsOptional()
  @IsNumber()
  peekInPrice: number;

  @IsOptional()
  @IsBoolean()
  enablePeekIn: boolean;
}
