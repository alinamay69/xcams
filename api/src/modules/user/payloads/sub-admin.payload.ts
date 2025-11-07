import {
    IsString, IsOptional, IsEmail, IsIn, Validate, IsNotEmpty
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Username } from '../validators/username.validator';
import { STATUS } from '../constants';

export class SubAdminAuthCreatePayload {
    @ApiProperty()
    @IsString()
    @IsEmail()
    @IsNotEmpty()
    email: string;

    @ApiProperty()
    @IsString()
    @IsNotEmpty()
    password: string;

    @ApiProperty()
    @IsString()
    @Validate(Username)
    @IsNotEmpty()
    username: string;

    @ApiProperty()
    @IsString()
    @IsIn([STATUS.ACTIVE, STATUS.INACTIVE, STATUS.PENDING])
    status: string;
}

export class SubAdminAuthUpdatePayload {
    @ApiProperty()
    @IsString()
    @IsEmail()
    @IsOptional()
    email: string;

    @ApiProperty()
    @IsString()
    @Validate(Username)
    @IsOptional()
    username: string;

    @ApiProperty()
    @IsString()
    @IsIn([STATUS.ACTIVE, STATUS.INACTIVE, STATUS.PENDING])
    status: string;
}