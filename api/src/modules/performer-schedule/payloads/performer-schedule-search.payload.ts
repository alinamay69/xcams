import { ApiProperty } from "@nestjs/swagger";
import { IsDateString, IsIn, IsOptional, IsString } from "class-validator";
import { SearchRequest } from "src/kernel";
import { STATUS } from "src/kernel/constants";

export class PerformerScheduleSearchPayload extends SearchRequest {
    @ApiProperty()
    @IsString()
    @IsOptional()
    q: string;
  
    @ApiProperty()
    @IsString()
    @IsOptional()
    performerId: string;
  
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
    @IsIn([STATUS.ACTIVE, STATUS.INACTIVE])
    status: string;
  }