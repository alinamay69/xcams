import {
  IsString,
  IsOptional,
  IsIn,
  IsNumber,
  IsBoolean
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class GalleryUpdatePayload {
  @ApiProperty()
  @IsOptional()
  name: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  description: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  @IsIn(['draft', 'active', 'inactive'])
  status: string;

  @ApiProperty()
  @IsBoolean()
  @IsOptional()
  isSale: boolean;

  @ApiProperty()
  @IsNumber()
  @IsOptional()
  token: number;

  @ApiProperty()
  @IsOptional()
  isAuction: boolean;

  @ApiProperty()
  @IsOptional()
  auctionEnd: Date;
  
  @ApiProperty()
  @IsOptional()
  minBidIncrement: number;
}
