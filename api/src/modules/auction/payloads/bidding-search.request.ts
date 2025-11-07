import { SearchRequest } from 'src/kernel/common';
import { ObjectId } from 'mongodb';
import { IsOptional, IsString } from 'class-validator';

export class BiddingSearchRequest extends SearchRequest {
  @IsOptional()
  @IsString()
    objectId?: ObjectId;

  @IsOptional()
  @IsString()
    objectType?: string;

  @IsOptional()
  @IsString()
    status?: string;

  @IsOptional()
  @IsString()
    createdBy?: ObjectId;
}
