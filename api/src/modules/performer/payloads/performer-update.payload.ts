import {
  IsString,
  Validate,
  IsEmail,
  IsOptional,
  IsIn,
  IsArray,
  MinLength,
  IsObject,
  IsBoolean,
  IsNumber,
  Min
} from 'class-validator';
import { Username } from 'src/modules/user/validators/username.validator';
import { GENDERS } from 'src/modules/user/constants';
import { ApiProperty } from '@nestjs/swagger';
import { PERFORMER_STATUSES } from '../constants';
import { ISchedule } from '../dtos';

export class PerformerUpdatePayload {
  @ApiProperty()
  @IsString()
  @IsOptional()
  name: string;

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
  @Validate(Username)
  @IsOptional()
  username: string;

  @ApiProperty()
  @IsString()
  // @IsOptional()
  @MinLength(6)
  @IsOptional()
  password: string;

  @ApiProperty()
  @IsString()
  @IsIn([PERFORMER_STATUSES.ACTIVE, PERFORMER_STATUSES.INACTIVE, PERFORMER_STATUSES.PENDING])
  @IsOptional()
  status = PERFORMER_STATUSES.ACTIVE;

  @ApiProperty()
  @IsEmail()
  @IsOptional()
  email: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  phone: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  phoneCode: string; // international code prefix

  @ApiProperty()
  @IsString()
  @IsOptional()
  avatarId: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  idVerificationId: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  documentVerificationId: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  releaseFormId: string;

  @ApiProperty()
  // @IsString()
  @IsOptional()
  // @IsIn(GENDERS)
  gender: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  country: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  city: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  state: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  zipcode: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  address: string;

  @ApiProperty()
  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  languages: string[];

  @ApiProperty()
  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  tags: string[];

  @ApiProperty()
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  categoryIds: string[];

  @ApiProperty()
  @IsOptional()
  @IsObject()
  schedule: ISchedule;

  @ApiProperty()
  @IsString()
  @IsOptional()
  timezone: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  noteForUser: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  hair: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  eyes: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  height: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  weight: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  ethnicity: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  pubicHair: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  bust: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  aboutMe: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  sexualReference: string;

  @ApiProperty()
  @IsOptional()
  dateOfBirth: any;

  @ApiProperty()
  @IsObject()
  @IsOptional()
  socials?: any;

  @ApiProperty()
  @IsBoolean()
  @IsOptional()
  twoFactorAuthenticationEnabled: boolean;

  @ApiProperty()
  @IsOptional()
  activateGiftGiving: boolean;

  @ApiProperty()
  @IsOptional()
  badgingId: string;
  
  @IsNumber()
  @Min(0)
  @IsOptional()
  monthlySnapchatSubscription?: number;

  @ApiProperty()
  @IsString()
  @IsOptional()
  snapchatId: string;

  @ApiProperty()
  @IsOptional()
  snapchatSubscriptionStatus?: boolean;

  @ApiProperty()
  @IsOptional()
  telegramUsername?: string;

  @IsNumber()
  @Min(0)
  @IsOptional()
  monthlyPrice?: number;

  @IsNumber()
  @Min(0)
  @IsOptional()
  yearlyPrice?: number;
  
  @IsNumber()
  @Min(0)
  @IsOptional()
  platinumMonthlyPrice?: number;

  @IsNumber()
  @Min(0)
  @IsOptional()
  platinumYearlyPrice?: number;
  
  @IsNumber()
  @Min(0)
  @IsOptional()
  diamondMonthlyPrice?: number;
  
  @IsNumber()
  @Min(0)
  @IsOptional()
  diamondYearlyPrice?: number;
}

export class AdminUpdatePayload {
  @ApiProperty()
  @IsString()
  @IsOptional()
  name: string;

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
  @Validate(Username)
  @IsOptional()
  username: string;

  @ApiProperty()
  @IsString()
  // @IsOptional()
  @MinLength(6)
  @IsOptional()
  password: string;

  @ApiProperty()
  @IsString()
  @IsIn([PERFORMER_STATUSES.ACTIVE, PERFORMER_STATUSES.INACTIVE, PERFORMER_STATUSES.PENDING])
  @IsOptional()
  status = PERFORMER_STATUSES.ACTIVE;

  @ApiProperty()
  @IsEmail()
  @IsOptional()
  email: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  phone: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  phoneCode: string; // international code prefix

  @ApiProperty()
  @IsString()
  @IsOptional()
  avatarId: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  idVerificationId: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  documentVerificationId: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  releaseFormId: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  @IsIn(GENDERS)
  gender: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  country: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  city: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  state: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  zipcode: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  address: string;

  @ApiProperty()
  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  languages: string[];

  @ApiProperty()
  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  tags: string[];

  @ApiProperty()
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  categoryIds: string[];

  @ApiProperty()
  @IsOptional()
  @IsObject()
  schedule: ISchedule;

  @ApiProperty()
  @IsString()
  @IsOptional()
  timezone: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  noteForUser: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  hair: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  eyes: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  height: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  weight: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  ethnicity: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  pubicHair: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  bust: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  aboutMe: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  sexualReference: string;

  @ApiProperty()
  @IsOptional()
  dateOfBirth: any;

  @ApiProperty()
  @IsOptional()
  emailVerified?: boolean;

  @ApiProperty()
  @IsObject()
  @IsOptional()
  socials?: any;

  @ApiProperty()
  @IsBoolean()
  @IsOptional()
  twoFactorAuthenticationEnabled: boolean;
  
  @ApiProperty()
  @IsBoolean()
  @IsOptional()
  verified: boolean;

  @IsString()
  @IsOptional()
  metaTitle: string;

  @IsString()
  @IsOptional()
  metaDescription: string;

  @IsString()
  @IsOptional()
  metaKeyword: string;

  @ApiProperty()
  @IsOptional()
  @IsString()
  studioId: string;

  @ApiProperty()
  @IsOptional()
  @IsString()
  activateGiftGiving: boolean;

  @ApiProperty()
  @IsOptional()
  badgingId: string;
  
  @ApiProperty()
  @IsOptional()
  @IsString()
  snapchatId: string;
}
