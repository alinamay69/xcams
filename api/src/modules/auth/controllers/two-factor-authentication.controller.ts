import {
  Body, Controller, HttpCode, HttpStatus, Post, UsePipes, ValidationPipe
} from '@nestjs/common';
import { DataResponse } from 'src/kernel';
import { VerifyTwoFactorAuthenticationPayload } from '../payloads';
import { TwoFactorAuthenticationService } from '../services';

@Controller('/auth/2fa')
export class TwoFactorAuthenticationController {
  constructor(
    private readonly twoFactorAuthenticationService: TwoFactorAuthenticationService
  ) { }

  @Post('/verify')
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ValidationPipe({transform: true, whitelist: true, forbidNonWhitelisted: true}))
  public async verify(@Body() payload: VerifyTwoFactorAuthenticationPayload) {
    return DataResponse.ok(await this.twoFactorAuthenticationService.verify2FA(payload));
  }

  @Post('/generate')
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ValidationPipe({transform: true, whitelist: true, forbidNonWhitelisted: true}))
  public async disable(@Body() payload: any) {
    return DataResponse.ok(await this.twoFactorAuthenticationService.generate2FA(payload.requestorId));
  }
}
