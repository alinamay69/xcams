import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { SearchRequest } from 'src/kernel';

export class StoriesCreatePayload {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
    title: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
    description: string;
}

export class StoriesUpdatePayload {
  @ApiProperty()
  @IsString()
  @IsOptional()
    title: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
    description: string;
}

export class StoriesSearchPayload extends SearchRequest {}

export class AdvancedStoriesSearchPayload extends StoriesSearchPayload {
  @ApiProperty()
  @IsString()
  @IsOptional()
    performerId: string;
}
