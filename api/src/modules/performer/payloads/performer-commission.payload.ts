import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber, IsOptional, IsString} from 'class-validator';

export class PerformerCommissionPayload {
  @ApiProperty()
  @IsNumber()
  @IsOptional()
  tipCommission: number;

  @ApiProperty()
  @IsNumber()
  @IsOptional()
  privateCallCommission: number;

  @ApiProperty()
  @IsNumber()
  @IsOptional()
  groupCallCommission: number;

  @ApiProperty()
  @IsNumber()
  @IsOptional()
  productCommission: number;

  @ApiProperty()
  @IsNumber()
  @IsOptional()
  albumCommission: number;

  @ApiProperty()
  @IsNumber()
  @IsOptional()
  videoCommission: number;

  @ApiProperty()
  @IsNumber()
  @IsOptional()
  eventPassCommission: number;

  @ApiProperty()
  @IsNumber()
  @IsOptional()
  snapchatCommission: number;

  @ApiProperty()
  @IsNumber()
  @IsOptional()
  customVideoCommission: number;

  @ApiProperty()
  @IsNumber()
  @IsOptional()
  spinWheelCommission: number;

  @ApiProperty()
  @IsNumber()
  @IsOptional()
  auctionVideoCommission: number;

  @ApiProperty()
  @IsNumber()
  @IsOptional()
  auctionGalleryCommission: number;

  @ApiProperty()
  @IsNumber()
  @IsOptional()
  auctionProductCommission: number;

  @ApiProperty()
  @IsNumber()
  @IsOptional()
  messageCommission: number;
}

export class AdminPerformerCommissionPayload extends PerformerCommissionPayload {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  performerId: string;

  @ApiProperty()
  @IsNumber()
  @IsOptional()
  tipCommission: number;

  @ApiProperty()
  @IsNumber()
  @IsOptional()
  privateCallCommission: number;

  @ApiProperty()
  @IsNumber()
  @IsOptional()
  groupCallCommission: number;

  @ApiProperty()
  @IsNumber()
  @IsOptional()
  productCommission: number;

  @ApiProperty()
  @IsNumber()
  @IsOptional()
  albumCommission: number;

  @ApiProperty()
  @IsNumber()
  @IsOptional()
  videoCommission: number;

  @ApiProperty()
  @IsNumber()
  @IsOptional()
  eventPassCommission: number;

  @ApiProperty()
  @IsNumber()
  @IsOptional()
  snapchatCommission: number;

  @ApiProperty()
  @IsNumber()
  @IsOptional()
  customVideoCommission: number;

  @ApiProperty()
  @IsNumber()
  @IsOptional()
  auctionProductCommission: number;

  @ApiProperty()
  @IsNumber()
  @IsOptional()
  messageCommission: number;
}

