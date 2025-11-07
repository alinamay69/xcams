import {
  BadRequestException,
  ForbiddenException,
  Inject, Injectable
} from '@nestjs/common';
import { Model } from 'mongoose';
import { toObjectId } from 'src/kernel/helpers/string.helper';
import { MailerService } from 'src/modules/mailer';
import { UserService } from 'src/modules/user/services';
import { PerformerService } from 'src/modules/performer/services';
import { TwoFactorAuthenticationModel } from '../models';
import { TWO_FACTOR_AUTHENTICATION_MODEL_PROVIDER } from '../providers/auth.provider';

@Injectable()
export class TwoFactorAuthenticationService {
  constructor(
    @Inject(TWO_FACTOR_AUTHENTICATION_MODEL_PROVIDER)
    private readonly twoFactorAuthenticationModel: Model<TwoFactorAuthenticationModel>,
    private readonly mailService: MailerService,
    private readonly userService: UserService,
    private readonly performerService: PerformerService

  ) {}

  public async generate2FA(senderId: any, type = 'email', length = 6) {
    if (!senderId) throw new ForbiddenException();

    let requestor = {} as any;

    const user = await this.userService.findById(senderId);
    if (user) {
      requestor = user;
    } else {
      const performer = await this.performerService.findById(senderId);
      requestor = performer
    }

    const token = String(Math.round(Math.random() * 10 ** length));

    await this.twoFactorAuthenticationModel.create({ userId: requestor._id, token, verified: false });

    if (type === 'email') {
      requestor.email && await this.mailService.send({
        to: requestor.email,
        subject: 'Two Factor Authentication',
        html: `<p>Your Two Factor Authentication: ${token}</p>`
      });
    }

    return true;
  }

  public async verify2FA(req: any) {
    const { token, userId } = req;
    const auth = await this.twoFactorAuthenticationModel.findOne({ userId: toObjectId(userId), token, verified: false });
    if (!auth) {
      // throw new UnauthorizedException();
      throw new BadRequestException('Invalid 2FA Code');
    }

    auth.verified = true;
    await auth.save();

    return true;
  }
}
