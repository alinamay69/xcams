import { IsString, IsOptional } from 'class-validator';
import { ApiProperty } from "@nestjs/swagger";
import { ObjectId } from "mongodb";
import { SearchRequest } from "src/kernel";

export class CrowdfundingSearchPayload extends SearchRequest {
  @ApiProperty()
  @IsString()
  @IsOptional()
  performerId: ObjectId;
}