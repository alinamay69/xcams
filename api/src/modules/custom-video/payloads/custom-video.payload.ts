import { ApiProperty } from "@nestjs/swagger";
import { IsOptional, IsString } from "class-validator";
import { ObjectId } from "mongoose";
import { SearchRequest } from "src/kernel";

export class CustomVideoPayload {
  @ApiProperty()
  @IsString()
  @IsOptional()
  performerId: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  title: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  description: string;

  @ApiProperty()
  @IsOptional()
  price: number;
}

export class CustomVideoPaySearchload extends SearchRequest {
  @ApiProperty()
  @IsString()
  @IsOptional()
  performerId: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  title: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  description: string;

  @ApiProperty()
  @IsOptional()
  price: number;
}

export class UserCustomVideoRequestPayload {
  @ApiProperty()
  @IsString()
  @IsOptional()
  userId: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  performerId: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  fileId: string | ObjectId;

  @ApiProperty()
  @IsString()
  @IsOptional()
  customVideoId: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  status: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  performerNote: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  userNote: string;
}

export class UserCustomVideoRequestSearchPayload extends SearchRequest {
  @ApiProperty()
  @IsString()
  @IsOptional()
  userId: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  performerId: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  fileId: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  customVideoId: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  status: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  performerNote: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  userNote: string;
}