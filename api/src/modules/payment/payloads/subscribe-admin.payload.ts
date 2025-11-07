import { IsNotEmpty, IsIn, IsOptional, IsString } from 'class-validator';

export class SubscribeAdminPayload {
  @IsNotEmpty()
  tierId: string;

  @IsNotEmpty()
  @IsIn(['monthly', 'yearly'])
  type: string;

  @IsOptional()
  @IsString()
  gateway: string;
}
