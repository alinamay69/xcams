import { IsString, IsOptional, IsIn } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class VideoUpdatePayload {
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
  @IsOptional()
  isAuction: boolean;

  @ApiProperty()
  @IsOptional()
  auctionEnd: Date;

  @ApiProperty()
  @IsOptional()
  minBidIncrement: number;
}
