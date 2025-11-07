import { IsNotEmpty, IsIn, IsOptional, IsString } from 'class-validator';

export class SubscribePerformerPayload {
  @IsNotEmpty()
  performerId: string;

  @IsNotEmpty()
  @IsIn(['monthly', 'yearly', 'platinum_monthly', 'platinum_yearly', 'diamond_monthly', 'diamond_yearly'])
  type: string;

  @IsOptional()
  @IsString()
  gateway: string;
}
