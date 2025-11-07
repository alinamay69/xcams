import { IsString, IsNotEmpty, IsNumber } from 'class-validator';
import { ApiProperty } from "@nestjs/swagger";

export class CrowdfundingUpdatePayload {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  title: string;
  
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  descriptions: string;
  
  @ApiProperty()
  @IsNumber()
  @IsNotEmpty()
  token: number;
}