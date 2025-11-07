import {
  IsString, IsOptional, IsIn, IsNotEmpty
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class VideoCreatePayload {
  @ApiProperty()
  @IsOptional()
  title: string;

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
  @IsOptional()
  isSaleVideo: boolean;

  @ApiProperty()
  @IsOptional()
  isAddProductLink: boolean;

  @ApiProperty()
  // @IsNumber()
  @IsOptional()
  token: number;

  @ApiProperty()
  @IsString()
  @IsOptional()
  productId: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  performerId: string;

  @ApiProperty()
  @IsOptional()
  type: string;

  @ApiProperty()
  @IsOptional()
  isAuction: boolean;

  @ApiProperty()
  @IsOptional()
  auctionEnd: string;

  @ApiProperty()
  @IsOptional()
  minBidIncrement: number;


}
