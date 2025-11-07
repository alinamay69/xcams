import { ApiProperty } from '@nestjs/swagger';
import {
  IsNotEmpty, IsOptional, IsString
} from 'class-validator';
import { SearchRequest } from 'src/kernel';

export class StreamGoalPayload {
  @ApiProperty()
  @IsNotEmpty()
  goals: any

  @ApiProperty()
  @IsOptional()
  @IsString()
  description: string;
}

export class SearchStreamGoalPayload extends SearchRequest {
  @ApiProperty()
  @IsOptional()
  @IsString()
  performerId: string;

  @ApiProperty()
  @IsOptional()
  @IsString()
  streamId: string;
}
