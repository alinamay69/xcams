import { ApiProperty } from '@nestjs/swagger';
import {
  IsString, IsOptional, IsNotEmpty, IsIn, IsNumber
} from 'class-validator';
import { ObjectId } from 'mongodb';
import { BIDDING_TYPE } from '../constants';

export class BiddingGalleryCreatePayload {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
    objectId: string;

  @ApiProperty()
  @IsNumber()
  @IsNotEmpty()
    price: number;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
    performerId: ObjectId;

  @IsString()
  @IsOptional()
  @IsIn([
    BIDDING_TYPE.VIDEO,
    BIDDING_TYPE.GALLERY,
    BIDDING_TYPE.PRODUCT,
    BIDDING_TYPE.FEED
  ])
    objectType = BIDDING_TYPE.GALLERY;
}
