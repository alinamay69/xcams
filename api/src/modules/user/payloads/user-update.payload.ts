import {
  IsString,
  IsOptional,
  IsEmail,
  Validate,
  // IsIn,
  // IsNotEmpty,
  IsDateString,
  IsBoolean
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Username } from '../validators/username.validator';
// import { GENDERS } from '../constants';

export class UserUpdatePayload {
  @ApiProperty()
  @IsString()
  @IsOptional()
  firstName: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  lastName: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  phone: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  name: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  city: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  state: string;

  @ApiProperty()
  @IsOptional()
  @IsEmail()
  email: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  @Validate(Username)
  username: string;

  @ApiProperty()
  // @IsString()
  // @IsIn(GENDERS)
  gender: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  country: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  timezone: string;

  @ApiProperty()
  @IsDateString()
  @IsOptional()
  dateOfBirth: Date;

  @ApiProperty()
  @IsBoolean()
  @IsOptional()
  twoFactorAuthenticationEnabled: boolean;

  @ApiProperty()
  @IsBoolean()
  @IsOptional()
  enableGhostMode: boolean;

  @ApiProperty()
  @IsOptional()
  @IsString()
  deliveryAddress: string;

  @ApiProperty()
  @IsOptional()
  @IsString()
  postalCode: string;
}
