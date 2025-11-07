import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsString } from "class-validator";

export  class VerifyTwoFactorAuthenticationPayload {
  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  userId: string;

  @ApiProperty()
  @IsNotEmpty({ message: '2FA code is required'})
  @IsString()
  token: string;
}