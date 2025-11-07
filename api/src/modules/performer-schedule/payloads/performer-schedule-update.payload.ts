import { ApiProperty } from "@nestjs/swagger";
import { IsBoolean, IsDateString, IsIn, IsNumber, IsOptional, IsString } from "class-validator";
import { STATUS } from "src/kernel/constants";

export class PerformerScheduleUpdatePayload {
    @ApiProperty()
    @IsString()
    @IsOptional()
    title: string;
  
    @ApiProperty()
    @IsNumber()
    @IsOptional()
    price: number;
  
    @ApiProperty()
    @IsOptional()
    @IsDateString()
    startAt: Date;
  
    @ApiProperty()
    @IsOptional()
    @IsDateString()
    endAt: Date;
  
    @ApiProperty()
    @IsString()
    @IsOptional()
    description: string;
  
    @ApiProperty()
    @IsString()
    @IsOptional()
    @IsIn([STATUS.ACTIVE, STATUS.INACTIVE])
    status: string;
  
    @ApiProperty()
    @IsBoolean()
    @IsOptional()
    isPrivate: boolean;
  }