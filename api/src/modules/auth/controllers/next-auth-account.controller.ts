import { Body, Controller, HttpCode, HttpStatus, Post, UsePipes, ValidationPipe } from '@nestjs/common';
import { UserService } from 'src/modules/user/services';
import { PerformerService } from 'src/modules/performer/services';
import { DataResponse } from 'src/kernel';
import { isEmail, toObjectId } from 'src/kernel/helpers/string.helper';
import { ConnectNextAuthAccountPayload } from '../payloads';
import { AuthService, NextAuthAccountService } from '../services';

@Controller('next-auth-account')
export class NextAuthAccountController {
  constructor(
    private readonly authService: AuthService,
    private readonly userService: UserService,
    private readonly performerService: PerformerService,
    private readonly nextAuthAccountService: NextAuthAccountService
  ) {}

  @Post('callback')
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ValidationPipe({whitelist: true}))
  async callback(@Body() payload: ConnectNextAuthAccountPayload) {
    // should accept private IP only
    let account =
      payload.source === 'user'
        ? await this.userService.findOne({$or: [{
          email: payload.key
        }, {
          username: payload.key
        }]})
        : await this.performerService.findOne({$or: [{
          email: payload.key
        }, {
          username: payload.key
        }]}) as any;
    if (!account) {
      account =
        payload.source === 'user'
          ? await this.userService.create(
              {
                // email: payload.email,
                ...(isEmail(payload.key) ? {email: payload.key} : { username: payload.key }),
                name: payload.name
              },
              {
                emailVerified: true
              }
            )
          : await this.performerService.create({
              // email: payload.email,
              ...(isEmail(payload.key) ? {email: payload.key} : { username: payload.key }),
              name: payload.name,
              emailVerified: true,
              username: null,
              status: 'active'
            } as any);
    }

    const auth = await this.authService.findBySource({
      sourceId: account._id,
      type: payload.provider
    });
    if (!auth) {
      await this.authService.createAuth({
        source: payload.source,
        sourceId: account._id,
        type: payload.provider,
        key: payload.key,
        value: payload.account.access_token
      });
    } else {
      auth.value = payload.account.access_token;
      await auth.save();
    }

    return DataResponse.ok({
      success: true
    });
  }

  @Post('connect')
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ValidationPipe({whitelist: true}))
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  async connect(@Body('userId') userId: string, @Body('key') key: string, @Body('provider') provider: string, @Body('token') token: string) {
    const account = await this.nextAuthAccountService.findByQuery({
      // access_token: token, // todo check access_token
      userId: toObjectId(userId),
      provider
    });

    if (!account) return DataResponse.ok({
      success: false
    });

    // check expires at

    const auth = await this.authService.findByQuery({
      // value: token,
      key,
      type: account.provider
    });

    if (!auth) return DataResponse.ok({
      success: false
    });

    return DataResponse.ok({
      success: true,
      role: auth.source,
      token: this.authService.generateJWT(auth, {
        expiresIn: 60 * 60 * 24
      })
    })
  }
}
