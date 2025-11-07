import {
  IsNotEmpty, IsOptional, IsString
} from 'class-validator';

export class SubscribeSnapchatPayload {
  @IsNotEmpty()
    performerId: string;

  @IsOptional()
  @IsString()
    gateway: string;
}
