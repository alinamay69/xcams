import { SearchRequest } from 'src/kernel/common';
import {
  IsString, IsOptional, IsNotEmpty
} from 'class-validator';

export class ReportCategorySearchRequestPayload extends SearchRequest {
  @IsOptional()
  @IsString()
  slug: string;
}

export class ReportCategoryCreatePayload {
  @IsString()
  @IsNotEmpty()
  title: string;

  @IsString()
  @IsNotEmpty()
  slug: string;

  @IsString()
  @IsOptional()
  description: string;
}

export class ReportCategoryUpdatePayload {
  @IsString()
  @IsNotEmpty()
  title: string;

  @IsString()
  @IsNotEmpty()
  slug: string;

  @IsString()
  @IsOptional()
  description: string;
}
