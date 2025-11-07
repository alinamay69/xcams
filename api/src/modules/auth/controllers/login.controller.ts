import {
  Post, HttpCode, HttpStatus, Body, Controller, ValidationPipe, UsePipes, UseInterceptors, HttpException
} from '@nestjs/common';
import { UserService } from 'src/modules/user/services';
import { DataResponse } from 'src/kernel';
import { SettingService } from 'src/modules/settings';
import { STATUS_PENDING, STATUS_INACTIVE } from 'src/modules/user/constants';
import { isEmail } from 'src/kernel/helpers/string.helper';
import { RecaptchaValidateInterceptor } from 'src/modules/utils/interceptors';
import { LoginPayload } from '../payloads';
import { AuthService } from '../services';
import {
  EmailOrPasswordIncorrectException,
  EmailNotVerifiedException,
  AccountInactiveException
} from '../exceptions';
import { TwoFactorAuthenticationService } from '../services/two-factor-authentication.service';

@Controller('auth')
export class LoginController {
  constructor(private readonly userService: UserService, private readonly authService: AuthService,
    private readonly twoFactorAuthenticationService: TwoFactorAuthenticationService) {}

  @Post(['users/login', 'admin/login'])
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  @UseInterceptors(RecaptchaValidateInterceptor)
  public async loginByEmail(@Body() req: LoginPayload): Promise<DataResponse<any>> {
    const username = req.username.toLowerCase();
    const query = [{ username }] as any[];
    if (isEmail(username)) query.push({ email: username });
    const user = await this.userService.findOne({
      $or: query
    });
    if (!user) throw new EmailOrPasswordIncorrectException();

    const auth = await this.authService.findBySource({
      sourceId: user._id
    });
    if (!auth) throw new EmailOrPasswordIncorrectException();

    if (!this.authService.verifyPassword(req.password, auth)) throw new EmailOrPasswordIncorrectException();

    if (SettingService.getValueByKey('requireEmailVerification') && !user.emailVerified) {
      throw new EmailNotVerifiedException();
    }

    // if (user.status === STATUS_PENDING) {
    //   throw new AccountPendingException();
    // }
     if (user.status === STATUS_INACTIVE || user.status === STATUS_PENDING) {
      throw new AccountInactiveException();

    }

    const authPassword = await this.authService.findBySource({
      sourceId: user._id,
      type: 'password'
    });

    if (!authPassword) {

      throw new HttpException('This account is not found. Please sign up', 404);

    }

    if (user.twoFactorAuthenticationEnabled) {
      if (!req.token) {
        await this.twoFactorAuthenticationService.generate2FA(user);
        return DataResponse.ok({ requireTwoFactorAuthentication: true, requestorId: user._id });
      }
      await this.twoFactorAuthenticationService.verify2FA({ userId: user._id, token: req.token });
    }
    const token = req.remember ? this.authService.generateJWT(authPassword, { expiresIn: 60 * 60 * 24 * 365 }) : this.authService.generateJWT(authPassword, { expiresIn: 60 * 60 * 24 * 1 });
    return DataResponse.ok({ token });
  }
}
