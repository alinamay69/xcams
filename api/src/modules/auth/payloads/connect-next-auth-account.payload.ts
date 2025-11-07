import { IsNotEmpty, IsOptional, IsString } from "class-validator";

export class ConnectNextAuthAccountPayload {
  @IsNotEmpty()
  @IsString()
  key: string;

  @IsNotEmpty()
  @IsString()
  source: string;

  @IsOptional()
  @IsString()
  name: string;

  @IsNotEmpty()
  provider: string;

  @IsNotEmpty()
  account: any;
}