/* eslint-disable no-param-reassign */
import {
  Injectable, Inject, forwardRef, HttpException
} from '@nestjs/common';
import { Model } from 'mongoose';
import * as moment from 'moment';
import {
  PageableData,
  EntityNotFoundException,
  QueueEventService,
  QueueEvent
} from 'src/kernel';
import { ObjectId } from 'mongodb';
import { UserService } from 'src/modules/user/services';
import { PerformerService } from 'src/modules/performer/services';
import { UserDto } from 'src/modules/user/dtos';
import { PerformerDto } from 'src/modules/performer/dtos';
import { CCBillService } from 'src/modules/payment/services';
import { MailerService } from 'src/modules/mailer';
import { SettingService } from 'src/modules/settings';
import { isObjectId } from 'src/kernel/helpers/string.helper';
import { SETTING_KEYS } from 'src/modules/settings/constants';
import { SNAPCHAT_SUBSCRIPTION_MODEL_PROVIDER } from '../providers/subscription.provider';
import {
  SubscriptionSearchRequestPayload
} from '../payloads';
import { SubscriptionDto } from '../dtos/subscription.dto';
import {
  SUBSCRIPTION_STATUS
} from '../constants';
import { SnapchatSubscription } from '../models/snapchat-subscription.model';

@Injectable()
export class SnapchatSubscriptionService {
  constructor(
    @Inject(forwardRef(() => PerformerService))
    private readonly performerService: PerformerService,
    @Inject(forwardRef(() => UserService))
    private readonly userService: UserService,
    @Inject(SNAPCHAT_SUBSCRIPTION_MODEL_PROVIDER)
    private readonly subscriptionModel: Model<SnapchatSubscription>,
    private readonly settingService: SettingService,
    private readonly mailService: MailerService,
    private readonly ccbillService: CCBillService,
    private readonly queueEventService: QueueEventService
  ) {
    this.queueEventService.subscribe('RECURRING_SYSTEM_CHANNEL', 'HANDLE_RECURRINGSYSTEM_UPDATED', this.handler.bind(this));
  }

  async handler(event: QueueEvent) {
    const {
      subscriptionId,
      recurringId
    } = event.data;

    await this.subscriptionModel.updateOne({ _id: subscriptionId }, { $set: { subscriptionId: recurringId } });
  }

  public async findSubscriptionList(query: any) {
    return this.subscriptionModel.find(query);
  }

  public async countSubscriptions(query: any) {
    return this.subscriptionModel.countDocuments(query);
  }

  public async adminSearch(
    req: SubscriptionSearchRequestPayload
  ): Promise<PageableData<SubscriptionDto>> {
    const query = {} as any;
    if (req.userId) {
      query.userId = req.userId;
    }
    if (req.performerId) {
      query.performerId = req.performerId;
    }
    if (req.subscriptionType) {
      query.subscriptionType = req.subscriptionType;
    }
    const sort = {
      [req.sortBy || 'updatedAt']: req.sort || 'desc'
    };

    const [data, total] = await Promise.all([
      this.subscriptionModel
        .find(query)
        .lean()
        .sort(sort)
        .limit(req.limit ? Number(req.limit) : 10)
        .skip(Number(req.offset)),
      this.subscriptionModel.countDocuments(query)
    ]);
    const subscriptions = data.map((d) => new SubscriptionDto(d));
    const UIds = data.map((d) => d.userId);
    const PIds = data.map((d) => d.performerId);
    const [users, performers] = await Promise.all([
      UIds.length ? this.userService.findByIds(UIds) : [],
      PIds.length ? this.performerService.findByIds(PIds) : []
    ]);
    subscriptions.forEach((subscription: SubscriptionDto) => {
      const performer = performers.find(
        (p) => p._id.equals(subscription.performerId)
      );
      const user = users.find(
        (u) => u._id.equals(subscription.userId)
      );
      // eslint-disable-next-line no-param-reassign
      subscription.userInfo = user ? new UserDto(user).toResponse() : null;
      // eslint-disable-next-line no-param-reassign
      subscription.performerInfo = performer ? new PerformerDto(performer).toResponse() : null;
    });
    return {
      data: subscriptions,
      total
    };
  }

  public async performerSearch(
    req: SubscriptionSearchRequestPayload,
    user: UserDto
  ): Promise<PageableData<SubscriptionDto>> {
    const query = {
      performerId: user._id
    } as any;
    if (req.userId) {
      query.userId = req.userId;
    }
    if (req.subscriptionType) {
      query.subscriptionType = req.subscriptionType;
    }
    const sort = {
      [req.sortBy || 'updatedAt']: req.sort || -1
    };
    const [data, total] = await Promise.all([
      this.subscriptionModel
        .find(query)
        .lean()
        .sort(sort)
        .limit(req.limit ? Number(req.limit) : 10)
        .skip(Number(req.offset)),
      this.subscriptionModel.countDocuments(query)
    ]);
    const subscriptions = data.map((d) => new SubscriptionDto(d));
    const UIds = data.map((d) => d.userId);
    const [users] = await Promise.all([
      UIds.length ? this.userService.findByIds(UIds) : []
      // UIds.length ? this.performerService.getBlockUserList({ performerId: user._id, userId: { $in: UIds } }) : []
    ]);
    subscriptions.forEach((subscription: SubscriptionDto) => {
      const userSearch = users.find(
        (u) => u._id?.toString() === subscription.userId?.toString()
      );
      // eslint-disable-next-line no-param-reassign
      subscription.userInfo = userSearch ? new UserDto(userSearch).toResponse() : null;
    });
    return {
      data: subscriptions,
      total
    };
  }

  public async userSearch(
    req: SubscriptionSearchRequestPayload,
    user: UserDto
  ): Promise<PageableData<SubscriptionDto>> {
    const query = {
      userId: user._id
    } as any;
    if (req.performerId) {
      query.performerId = req.performerId;
    }
    if (req.subscriptionType) {
      query.subscriptionType = req.subscriptionType;
    }
    const sort = {
      [req.sortBy || 'updatedAt']: req.sort || -1
    };
    const [data, total] = await Promise.all([
      this.subscriptionModel
        .find(query)
        .lean()
        .sort(sort)
        .limit(req.limit ? Number(req.limit) : 10)
        .skip(Number(req.offset)),
      this.subscriptionModel.countDocuments(query)
    ]);
    const subscriptions = data.map((d) => new SubscriptionDto(d));
    const UIds = data.map((d) => d.userId);
    const PIds = data.map((d) => d.performerId);
    const [users, performers] = await Promise.all([
      UIds.length ? this.userService.findByIds(UIds) : [],
      PIds.length ? this.performerService.findByIds(PIds) : []
    ]);
    subscriptions.forEach((subscription: SubscriptionDto) => {
      const performer = performers.find(
        (p) => p._id.equals(subscription.performerId)
      );
      const userSearch = users.find(
        (u) => u._id.equals(subscription.userId)
      );
      // eslint-disable-next-line no-param-reassign
      subscription.userInfo = userSearch ? new UserDto(userSearch).toResponse() : null;
      // eslint-disable-next-line no-param-reassign
      subscription.performerInfo = performer ? new PerformerDto(performer).toResponse() : null;
    });
    return {
      data: subscriptions,
      total
    };
  }

  public async checkSubscribed(
    performerId: string | ObjectId,
    userId: string | ObjectId
  ): Promise<any> {
    if (performerId?.toString() === userId?.toString()) {
      return 1;
    }
    const item = await this.subscriptionModel.findOne({
      performerId,
      userId
    });

    if (!item) return false;

    return item.status === 'active' && moment(item.expiredAt).endOf('day').isAfter(new Date());
  }

  public async findOneSubscription(
    performerId: string | ObjectId,
    userId: string | ObjectId
  ) {
    const subscription = await this.subscriptionModel.findOne({
      performerId,
      userId
    });
    return subscription;
  }

  public async performerTotalSubscriptions(performerId: string | ObjectId) {
    return this.subscriptionModel.countDocuments({ performerId, expiredAt: { $gt: new Date() } });
  }

  public async findById(id: string | ObjectId): Promise<SnapchatSubscription> {
    const data = await this.subscriptionModel.findById(id);
    return data;
  }

  public async findBySubscriptionId(subscriptionId: string) {
    return this.subscriptionModel.findOne({
      subscriptionId
    });
  }

  public async getAllSubscribers(performerId) {
    return this.subscriptionModel.find({
      performerId,
      expiredAt: { $gt: new Date() }
    }).select('userId');
  }

  public async cancelSubscription(id: string, subscription: SnapchatSubscription) {
    if (!isObjectId(id)) {
      throw new EntityNotFoundException();
    }
    if (!subscription || subscription.status === SUBSCRIPTION_STATUS.DEACTIVATED
    ) {
      throw new EntityNotFoundException();
      
    }
    if (!subscription.subscriptionId) {
      subscription.expiredAt = new Date();
      subscription.status = SUBSCRIPTION_STATUS.DEACTIVATED;
      subscription.updatedAt = new Date();
      await subscription.save();
      await this.performerService.updateSubscriptionStat(
        subscription.performerId,
        -1
      );
      return { success: true };
    }
    const { paymentGateway } = subscription;
    if (paymentGateway === 'ccbill') {
      const [
        ccbillClientAccNo,
        ccbillDatalinkUsername,
        ccbillDatalinkPassword
      ] = await Promise.all([
        this.settingService.getKeyValue(SETTING_KEYS.CCBILL_CLIENT_ACCOUNT_NUMBER),
        this.settingService.getKeyValue(SETTING_KEYS.CCBILL_DATALINK_USERNAME),
        this.settingService.getKeyValue(SETTING_KEYS.CCBILL_DATALINK_PASSWROD)
      ]);
      if (!ccbillClientAccNo || !ccbillDatalinkUsername || !ccbillDatalinkPassword) {
        throw new EntityNotFoundException();
      }

      const status = await this.ccbillService.cancelSubscription({
        subscriptionId: subscription.subscriptionId,
        ccbillClientAccNo,
        ccbillDatalinkUsername,
        ccbillDatalinkPassword
      });
      if (!status) throw new HttpException('Could not cancel this subscription on CCbill, please try again later', 422);
    }
    if (paymentGateway === 'verotel') {
      // TODO cancel Verotel subscription
      throw new HttpException('We do not cancelation subscription Verotel for now, please try again later', 422);
    }
    subscription.status = SUBSCRIPTION_STATUS.DEACTIVATED;
    subscription.updatedAt = new Date();
    await subscription.save();
    const performer = await this.performerService.findById(
      subscription.performerId
    );
    const user = await this.userService.findById(subscription.userId);
    if (performer && performer.email && user) {
      await this.mailService.send({
        subject: 'Cancel Subscription',
        to: performer.email,
        data: {
          performer,
          user
        },
        template: 'performer-cancel-subscription'
      });
    }

    return { success: true };
  }

  public async resendSnapchatID(id: string) {
    if (!isObjectId(id)) {
      throw new EntityNotFoundException();
    }
    const subscription = await this.subscriptionModel.findById(id);
    if (!subscription || subscription.status === SUBSCRIPTION_STATUS.DEACTIVATED) throw new EntityNotFoundException();

    const [user, performer] = await Promise.all([
      this.userService.findById(subscription.userId),
      this.performerService.findById(subscription.performerId)
    ]);

    if (!user || !performer) return;
    if (user.email) {
      await this.mailService.send({
        subject: 'Performer Snapchat ID',
        to: user.email,
        data: {
          uname: user.username,
          pname: performer.username,
          id: performer.snapchatId
        },
        template: 'send-user-performer-snapchat-id'
      });
    }
  }
}
