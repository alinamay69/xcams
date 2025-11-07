import { ApiProperty } from "@nestjs/swagger";
import { IsBoolean, IsDateString, IsIn, IsNotEmpty, IsNumber, IsOptional, IsString, ValidateIf } from "class-validator";
import { STATUS } from "src/kernel/constants";

export class PerformerScheduleCreatePayload {
    @ApiProperty()
    @IsString()
    @IsNotEmpty()
    title: string;

    @ApiProperty()
    @IsString()
    @IsOptional()
    description: string;

    @ApiProperty()
    @IsBoolean()
    @IsOptional()
    isPrivate: boolean;

    @ValidateIf((o) => o.isPrivate === true)
    @ApiProperty()
    @IsNotEmpty()
    @IsNumber()
    price: number;

    @ApiProperty()
    @IsNotEmpty()
    @IsDateString()
    startAt: Date;

    @ApiProperty()
    @IsNotEmpty()
    @IsDateString()
    endAt: Date;

    @ApiProperty()
    @IsString()
    @IsOptional()
    @IsIn([STATUS.ACTIVE, STATUS.INACTIVE])
    status: string;
}