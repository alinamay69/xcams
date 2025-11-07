import {
  IsNotEmpty,
  IsNumber,
  Min,
  IsOptional,
  IsString
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class SendContributePayload {
  @ApiProperty()
  @IsNumber()
  @Min(1)
  @IsNotEmpty()
  token: number;

  @ApiProperty()
  @IsOptional()
  @IsNotEmpty()
  crowdfundfingId: string;
}
