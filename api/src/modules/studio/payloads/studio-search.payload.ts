import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';
import { SearchRequest } from 'src/kernel';

export class StudioSearchPayload extends SearchRequest {
  @ApiProperty()
  @IsOptional()
  @IsString()
  studioId: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  status: string;
}
