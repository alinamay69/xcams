import {
  Injectable, Inject, forwardRef, Logger
} from '@nestjs/common';
import { Model } from 'mongoose';
import { QueueEventService, QueueEvent } from 'src/kernel';
import {
  PAYMENT_TYPE,
  ORDER_PAID_SUCCESS_CHANNEL
} from 'src/modules/payment/constants';
import { EVENT, STATUS } from 'src/kernel/constants';
import * as moment from 'moment';
import { OrderModel, PaymentTransactionModel } from 'src/modules/payment/models';
import { PerformerService } from 'src/modules/performer/services';
import { UserService } from 'src/modules/user/services';
import { MailerService } from 'src/modules/mailer';
import { SettingService } from 'src/modules/settings';
import { SETTING_KEYS } from 'src/modules/settings/constants';
import { SnapchatSubscription } from '../models/snapchat-subscription.model';
import { SNAPCHAT_SUBSCRIPTION_MODEL_PROVIDER } from '../providers/subscription.provider';
import { SubscriptionDto } from '../dtos/subscription.dto';

const UPDATE_SNAPCHAT_SUBSCRIPTION_CHANNEL = 'UPDATE_SNAPCHAT_SUBSCRIPTION_CHANNEL';

@Injectable()
export class OrderSnapchatSubscriptionListener {
  private logger = new Logger(OrderSnapchatSubscriptionListener.name);

  constructor(
    @Inject(forwardRef(() => PerformerService))
    private readonly performerService: PerformerService,
    @Inject(forwardRef(() => UserService))
    private readonly userService: UserService,
    @Inject(SNAPCHAT_SUBSCRIPTION_MODEL_PROVIDER)
    private readonly subscriptionModel: Model<SnapchatSubscription>,
    private readonly queueEventService: QueueEventService,
    private readonly mailService: MailerService
  ) {
    this.queueEventService.subscribe(
      ORDER_PAID_SUCCESS_CHANNEL,
      UPDATE_SNAPCHAT_SUBSCRIPTION_CHANNEL,
      this.handleListenSubscription.bind(this)
    );
  }

  public async handleListenSubscription(
    event: QueueEvent
  ): Promise<any> {
    try {
      if (![EVENT.CREATED, EVENT.DELETED].includes(event.eventName)) {
        return;
      }
      const { transaction, order } = event.data;      

      if (![PAYMENT_TYPE.MONTHLY_SNAPCHAT_SUBSCRIPTION].includes(order.type)) {
        return;
      }
      // not support for other gateway
      if (transaction.paymentGateway === 'ccbill') {
        await this.handleCCBillSubscription(order, transaction);
      } else if (transaction.paymentGateway === 'verotel') {
        await this.handleVerotelSubscription(order, transaction);
      } else {
        await this.handlleSubscription(order, transaction);
      }
    } catch (e) {
      this.logger.error(e);
    }
  }

  private async handlleSubscription(order: OrderModel, transaction: PaymentTransactionModel) {
    const existSubscription = await this.subscriptionModel.findOne({
      userId: order.buyerId,
      performerId: order.sellerId
    });

    const days = 30;
    const expiredAt = moment().add(days, 'days').toDate();
    const subscriptionId = transaction?.paymentResponseInfo?.subscriptionID
    || transaction?.paymentResponseInfo?.subscription_id || null;
    const paymentResponseInfo = transaction?.paymentResponseInfo || {} as any;
    const { paymentGateway } = transaction;
    const startRecurringDate = new Date();
    const nextRecurringDate = expiredAt;

    if (existSubscription) {
      existSubscription.expiredAt = new Date(expiredAt);
      existSubscription.updatedAt = new Date();
      existSubscription.subscriptionType = transaction.type;
      existSubscription.transactionId = transaction._id;
      existSubscription.meta = paymentResponseInfo;
      existSubscription.subscriptionId = subscriptionId;
      existSubscription.paymentGateway = paymentGateway;
      existSubscription.startRecurringDate = startRecurringDate;
      existSubscription.nextRecurringDate = nextRecurringDate;
      existSubscription.status = STATUS.ACTIVE;
      await existSubscription.save();
      await this.handleMailerSubscription(new SubscriptionDto(existSubscription));
      return true;
    }

    const newSubscription = await this.subscriptionModel.create({
      performerId: order.sellerId,
      userId: order.buyerId,
      createdAt: new Date(),
      updatedAt: new Date(),
      expiredAt: new Date(expiredAt),
      subscriptionType: transaction.type,
      subscriptionId,
      meta: paymentResponseInfo,
      paymentGateway,
      startRecurringDate,
      nextRecurringDate,
      transactionId: transaction._id,
      status: STATUS.ACTIVE
    });
    await this.handleMailerSubscription(new SubscriptionDto(newSubscription));
    return true;
  }

  private async handleCCBillSubscription(order: OrderModel, transaction: PaymentTransactionModel) {
    const existSubscription = await this.subscriptionModel.findOne({
      userId: order.buyerId,
      performerId: order.sellerId
    });

    const days = 30;
    // ccbill rules, today is the first day
    const expiredAt = moment().add(days, 'days').toDate();
    const subscriptionType = transaction.type;
    const subscriptionId = transaction?.paymentResponseInfo?.subscriptionId
      || transaction?.paymentResponseInfo?.subscription_id || null;
    const paymentResponseInfo = transaction?.paymentResponseInfo || {} as any;
    const { paymentGateway } = transaction;
    const startRecurringDate = new Date();
    const nextRecurringDate = expiredAt;
    if (existSubscription) {
      existSubscription.expiredAt = new Date(expiredAt);
      existSubscription.updatedAt = new Date();
      existSubscription.subscriptionType = subscriptionType;
      existSubscription.transactionId = transaction._id;
      existSubscription.meta = paymentResponseInfo;
      existSubscription.subscriptionId = subscriptionId;
      existSubscription.paymentGateway = paymentGateway;
      existSubscription.startRecurringDate = startRecurringDate;
      existSubscription.nextRecurringDate = nextRecurringDate;
      existSubscription.status = STATUS.ACTIVE;
      await existSubscription.save();
      await this.handleMailerSubscription(new SubscriptionDto(existSubscription));
      return new SubscriptionDto(existSubscription);
    }
    const newSubscription = await this.subscriptionModel.create({
      performerId: order.sellerId,
      userId: order.buyerId,
      createdAt: new Date(),
      updatedAt: new Date(),
      expiredAt: new Date(expiredAt),
      subscriptionType,
      subscriptionId,
      meta: paymentResponseInfo,
      paymentGateway,
      startRecurringDate,
      nextRecurringDate,
      transactionId: transaction._id,
      status: STATUS.ACTIVE
    });

    await this.handleMailerSubscription(new SubscriptionDto(newSubscription));
    return new SubscriptionDto(newSubscription);
  }

  private async handleVerotelSubscription(order: OrderModel, transaction: PaymentTransactionModel) {
    const existSubscription = await this.subscriptionModel.findOne({
      userId: order.buyerId,
      performerId: order.sellerId
    });
    const expiredAt = moment()
      .add(30, 'days')
      .toDate();
    const subscriptionType = transaction.type;
    const subscriptionId = transaction?.paymentResponseInfo?.referenceID;
    const paymentResponseInfo = transaction?.paymentResponseInfo || {} as any;
    const { paymentGateway } = transaction;
    if (existSubscription) {
      existSubscription.expiredAt = new Date(expiredAt);
      existSubscription.updatedAt = new Date();
      existSubscription.subscriptionType = subscriptionType;
      existSubscription.transactionId = transaction._id;
      existSubscription.meta = paymentResponseInfo;
      existSubscription.subscriptionId = subscriptionId;
      existSubscription.paymentGateway = paymentGateway;
      existSubscription.startRecurringDate = new Date();
      existSubscription.nextRecurringDate = moment(new Date(expiredAt)).add(1, 'day').toDate();
      existSubscription.status = STATUS.ACTIVE;
      await existSubscription.save();
      await this.handleMailerSubscription(new SubscriptionDto(existSubscription));
      return new SubscriptionDto(existSubscription);
    }

    const newSubscription = await this.subscriptionModel.create({
      performerId: order.sellerId,
      userId: order.buyerId,
      createdAt: new Date(),
      updatedAt: new Date(),
      expiredAt: new Date(expiredAt),
      subscriptionType,
      subscriptionId,
      meta: paymentResponseInfo,
      paymentGateway,
      startRecurringDate: new Date(),
      nextRecurringDate: moment(new Date(expiredAt)).add(1, 'day').toDate(),
      transactionId: transaction._id,
      status: STATUS.ACTIVE
    });
    await this.handleMailerSubscription(new SubscriptionDto(newSubscription));
    return new SubscriptionDto(newSubscription);
  }

  public async handleMailerSubscription(subscription: SubscriptionDto) {
    const [user, performer] = await Promise.all([
      this.userService.findById(subscription.userId),
      this.performerService.findById(subscription.performerId)
    ]);

    if (!user || !performer) return;

    const adminEmail = SettingService.getValueByKey(SETTING_KEYS.ADMIN_EMAIL);
    if (adminEmail) {
      await this.mailService.send({
        subject: 'New Snapchat Subscription Notification',
        to: adminEmail,
        data: {
          uname: user.username,
          pname: performer.username
        },
        template: 'new-user-snapchat-subscription-notify-admin'
      });
    }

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

    if (performer.email) {
      await this.mailService.send({
        subject: 'New Snapchat Subscription',
        to: performer.email,
        data: {
          uname: user.username,
          pname: performer.username
        },
        template: 'performer-new-snapchat-subscription'
      });
    }
  }
}
