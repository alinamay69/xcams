import {
  IsString,
  IsNotEmpty,
  IsNumber,
  IsOptional
} from 'class-validator';
import { ObjectId } from 'mongoose';
import { ApiProperty } from '@nestjs/swagger';

export class GiftCreatePayload {
  @ApiProperty()
  @IsOptional()
  giftImageUrl: string | ObjectId;

  @ApiProperty()
  @IsNotEmpty({message: 'Please upload Gift image'})
  giftImageId: string | ObjectId;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty()
  @IsNumber()
  @IsNotEmpty()
  price: number;
}