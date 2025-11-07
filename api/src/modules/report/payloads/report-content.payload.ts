import { SearchRequest } from 'src/kernel/common';
import {
  IsString, IsOptional, IsNotEmpty, IsIn
} from 'class-validator';
import { REPORT_TARGET } from '../constants';

export class ReportContentCreatePayload {
  @IsString()
  @IsOptional()
  @IsIn([
    REPORT_TARGET.GALLERY,
    REPORT_TARGET.VIDEO,
    REPORT_TARGET.PERFORMER,
    REPORT_TARGET.PRODUCT,
    REPORT_TARGET.STREAM
  ])
  target = REPORT_TARGET.VIDEO;

  @IsString()
  @IsNotEmpty()
  targetId: string;

  @IsString()
  @IsNotEmpty()
  source: string;

  @IsOptional()
  @IsNotEmpty()
  sourceId?: string;

  @IsOptional()
  @IsNotEmpty()
  performerId?: string;

  @IsString()
  @IsNotEmpty()
  title: string;

  @IsString()
  @IsOptional()
  description: string;

  @IsString()
  @IsNotEmpty()
  status: string;

  @IsString()
  @IsOptional()
  fileId: string;
}

export class ReportContentSearchRequestPayload extends SearchRequest {
  @IsOptional()
  @IsString()
  target?: string;

  @IsOptional()
  @IsString()
  targetId?: string;

  @IsOptional()
  @IsString()
  source?: string;

  @IsOptional()
  @IsString()
  sourceId?: string;

  @IsOptional()
  @IsString()
  performerId?: string;

  @IsString()
  @IsOptional()
  status: string;
}
