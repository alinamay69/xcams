/* eslint-disable camelcase */
import {
  Injectable,
  Inject,
  BadRequestException,
  HttpException,
  forwardRef
} from '@nestjs/common';
import {
  QueueEventService,
  QueueEvent,
  EntityNotFoundException
} from 'src/kernel';
import { EVENT } from 'src/kernel/constants';
import { Model } from 'mongoose';
import { ObjectId } from 'mongodb';
import { SettingService } from 'src/modules/settings';
import { SETTING_KEYS } from 'src/modules/settings/constants';
import { PerformerService } from 'src/modules/performer/services';
import { SubscriptionService } from 'src/modules/subscription/services/subscription.service';
import { MissingConfigPaymentException } from '../exceptions';
import {
  PAYMENT_PAYPAL_STATUS,
  PAYMENT_STATUS,
  TRANSACTION_SUCCESS_CHANNEL
} from '../constants';
import { OrderModel, PaymentTransactionModel } from '../models';
import { PAYMENT_TRANSACTION_MODEL_PROVIDER } from '../providers';
import { CCBillService } from './ccbill.service';
import { PaypalService } from './paypal.service';

const SUPPORTED_GATEWAYS = ['ccbill', 'paypal'];
@Injectable()
export class PaymentService {
  constructor(
    @Inject(PAYMENT_TRANSACTION_MODEL_PROVIDER)
    // eslint-disable-next-line no-shadow
    private readonly PaymentTransactionModel: Model<PaymentTransactionModel>,
    private readonly ccbillService: CCBillService,
    private readonly paypalService: PaypalService,
    private readonly settingService: SettingService,
    private readonly queueEventService: QueueEventService,
    @Inject(forwardRef(() => PerformerService))
    private readonly performerService: PerformerService,
    private readonly subscriptionService: SubscriptionService
  ) {}

  public async findById(id: string | ObjectId) {
    return this.PaymentTransactionModel.findById(id);
  }

  private async _getCCBillSettings() {
    const [
      flexformId,
      subAccountNumber,
      salt,
      currencyCode
    ] = await Promise.all([
      this.settingService.getKeyValue(SETTING_KEYS.CCBILL_FLEXFORM_ID),
      this.settingService.getKeyValue(SETTING_KEYS.CCBILL_SUB_ACCOUNT_NUMBER),
      this.settingService.getKeyValue(SETTING_KEYS.CCBILL_SALT),
      this.settingService.getKeyValue(SETTING_KEYS.CCBILL_CURRENCY_CODE)
    ]);
    if (!flexformId || !subAccountNumber || !salt) {
      throw new MissingConfigPaymentException();
    }

    return {
      flexformId,
      subAccountNumber,
      salt,
      currencyCode
    };
  }

  private async _createTransactionFromOrder(order: OrderModel, paymentGateway) {
    const paymentTransaction = new this.PaymentTransactionModel();
    paymentTransaction.orderId = order._id;
    paymentTransaction.paymentGateway = paymentGateway;
    paymentTransaction.buyerSource = order.buyerSource;
    paymentTransaction.buyerId = order.buyerId;
    paymentTransaction.type = order.type;
    paymentTransaction.totalPrice = order.totalPrice;
    paymentTransaction.products = [{
      name: order.name,
      description: order.description,
      price: order.totalPrice,
      productType: order.productType,
      productId: order.productId,
      quantity: order.quantity,
      extraInfo: null
    }];
    paymentTransaction.paymentResponseInfo = null;
    paymentTransaction.status = PAYMENT_STATUS.PENDING;
    return paymentTransaction.save();
  }

  public async subscribeSnapchatByPaypal(
    order: OrderModel,
    paymentGateway
  ) {
    if (paymentGateway === 'paypal') {
      const transaction = await this.PaymentTransactionModel.create({
        paymentGateway,
        orderId: order._id,
        source: order.buyerSource,
        sourceId: order.buyerId,
        type: order.type,
        totalPrice: order.totalPrice,
        products: [],
        status: PAYMENT_STATUS.PENDING
      });
      
      const performer = await this.performerService.findById(order.sellerId);
      if (!performer) throw new EntityNotFoundException();
      const subscriptionPlan = await this.paypalService.createSubscriptionPlan(transaction, performer);

      // transaction.paymentToken = subscriptionPlan.plan_id;
      // await transaction.save();
      return {
        id: subscriptionPlan.plan_id,
        transactionId: transaction._id
      };
    }
    throw new MissingConfigPaymentException();
  }

  public async processSinglePayment(order: OrderModel, paymentGateway?: string) {
    if (!SUPPORTED_GATEWAYS.includes(paymentGateway)) throw new BadRequestException(`Does not support payment gateway${paymentGateway}`);

    if (paymentGateway === 'paypal') {
      const transaction = await this._createTransactionFromOrder(order, paymentGateway);
      const ppResponse = await this.paypalService.singlePurchase(transaction.totalPrice, {
        items: [{
          name: order.name,
          description: order.description,
          quantity: order.quantity
        }],
        referenceId: transaction._id?.toString(),
        description: order.description
      });

      await this.PaymentTransactionModel.updateOne({ _id: transaction._id }, {
        $set: {
          paymentToken: ppResponse.id
        }
      });
      return ppResponse;
    }

    // if (paymentGateway === 'paypal') {
    //   const transaction = await this.PaymentTransactionModel.create({
    //     paymentGateway,
    //     orderId: order._id,
    //     source: order.buyerSource,
    //     sourceId: order.buyerId,
    //     type: order.type,
    //     totalPrice: order.totalPrice,
    //     status: PAYMENT_STATUS.PENDING,
    //     products: []
    //   });
    //   const resp = await this.paypalService.singlePayment({ transaction });
    //   transaction.paymentResponseInfo = resp;
    //   transaction.paymentToken = resp?.id;
    //   await transaction.save();
    //   return {
    //     paymentUrl: resp?.links && resp?.links.find((p) => p.rel === 'approve').href,
    //     id: transaction.paymentToken
    //   };
    // }

    // TODO - filter for other service
    const ccbillConfig = await this._getCCBillSettings();

    const transaction = await this._createTransactionFromOrder(order, paymentGateway);
    return this.ccbillService.singlePurchase(Object.assign(ccbillConfig, {
      price: transaction.totalPrice,
      transactionId: transaction._id
    }));
  }

  public async ccbillSinglePaymentSuccessWebhook(payload: Record<string, any>) {
    const transactionId = payload['X-transactionId'] || payload.transactionId;
    if (!transactionId) {
      throw new BadRequestException();
    }
    const checkForHexRegExp = /^[0-9a-fA-F]{24}$/;
    if (!checkForHexRegExp.test(transactionId)) {
      return { ok: false };
    }
    const transaction = await this.PaymentTransactionModel.findById(
      transactionId
    );
    if (!transaction || transaction.status !== PAYMENT_STATUS.PENDING) {
      return { ok: false };
    }
    transaction.status = PAYMENT_STATUS.SUCCESS;
    transaction.paymentResponseInfo = payload;
    await transaction.save();
    await this.queueEventService.publish(
      new QueueEvent({
        channel: TRANSACTION_SUCCESS_CHANNEL,
        eventName: EVENT.CREATED,
        data: transaction
      })
    );
    return { ok: true };
  }

  public async ccbillRenewalSuccessWebhook(payload: any) {
    const subscriptionId = payload.subscriptionId || payload.subscription_id;
    if (!subscriptionId) {
      throw new BadRequestException();
    }
    const transaction = await this.PaymentTransactionModel.findOne({
      'paymentResponseInfo.subscriptionId': subscriptionId
    });
    if (!transaction) {
      return { ok: false };
    }

    // TODO - create new order for this transaction!

    const newTransaction = new this.PaymentTransactionModel(transaction.toObject());
    newTransaction.paymentResponseInfo = payload;
    newTransaction.status = PAYMENT_STATUS.SUCCESS;
    await newTransaction.save();
    await this.queueEventService.publish(
      new QueueEvent({
        channel: TRANSACTION_SUCCESS_CHANNEL,
        eventName: EVENT.CREATED,
        data: newTransaction
      })
    );
    return { ok: true };
  }

  public async updatePaypalTransaction(orderId: string) {
    const transaction = await this.PaymentTransactionModel.findOne({ paymentToken: orderId });
    if (!transaction || transaction.status !== PAYMENT_STATUS.PENDING) {
      return { ok: false };
    }

    const orderInfo = await this.paypalService.getOrderDetails(orderId);
    if (orderInfo.status === 'APPROVED') {
      const resp = await this.paypalService.captureOrder(orderId);
      if (resp.status !== 'COMPLETED') return { ok: false };
    } else if (!this.paypalService.isCompletedOrderByStatus(orderInfo.status)) {
      transaction.status = PAYMENT_STATUS.CANCELLED;
      transaction.paymentResponseInfo = orderInfo;
      await transaction.save();
      return { ok: false };
    }

    transaction.status = PAYMENT_STATUS.SUCCESS;
    transaction.paymentResponseInfo = orderInfo;
    await transaction.save();
    await this.queueEventService.publish(
      new QueueEvent({
        channel: TRANSACTION_SUCCESS_CHANNEL,
        eventName: EVENT.CREATED,
        data: transaction
      })
    );
    return { ok: true };
  }
  
  public async subscribeSnapchat(
    order: OrderModel,
    paymentGateway = 'ccbill'
  ) {
    if (paymentGateway === 'ccbill') {
      const {
        flexformId,
        subAccountNumber,
        salt
      } = await this._getCCBillSettings();

      const transaction = new this.PaymentTransactionModel({
        paymentGateway,
        orderId: order._id,
        source: order.buyerSource,
        sourceId: order.buyerId,
        type: order.type,
        totalPrice: order.totalPrice,
        products: [],
        status: PAYMENT_STATUS.PENDING
      });

      return this.ccbillService.subscription({
        salt,
        flexformId,
        subAccountNumber,
        price: parseFloat(order.totalPrice.toFixed(2)),
        transactionId: transaction._id,
        subscriptionType: order.type
      });
    }
    throw new MissingConfigPaymentException();
  }

  public async paypalCaptureOrder(orderId: string) {
    const transaction = await this.PaymentTransactionModel.findOne({ paymentToken: orderId });
    if (!transaction) throw new HttpException('Transaction was not found', 404);
    const resp = await this.paypalService.captureOrder(orderId);
    if (transaction.status !== PAYMENT_STATUS.SUCCESS && resp.status === 'COMPLETED') {
      transaction.status = PAYMENT_STATUS.SUCCESS;
      transaction.paymentResponseInfo = resp;
      await transaction.save();
      await this.queueEventService.publish(
        new QueueEvent({
          channel: TRANSACTION_SUCCESS_CHANNEL,
          eventName: EVENT.CREATED,
          data: transaction
        })
      );
      // const redirectUrl = `/payment/success?transactionId=${transaction._id?.toString().slice(16, 24)}`;
      // redirectUrl && await this.socketUserService.emitToUsers(transaction.sourceId, 'payment_status_callback', { redirectUrl });
    }
    return true;
  }

  public async paypalCaptureSubscription(payload: any) {
    const transaction = await this.PaymentTransactionModel.findOne({ _id: payload.transactionId });
    if (!transaction) {
      throw new HttpException('Transaction was not found', 404);
    }
    const resp = await this.paypalService.captureSubscription(payload.subscriptionID);
    if (resp.success) {
      transaction.status = PAYMENT_STATUS.SUCCESS;
      transaction.paymentToken = payload.orderID;
      transaction.paymentResponseInfo = payload;
      await transaction.save();
      await this.queueEventService.publish(
        new QueueEvent({
          channel: TRANSACTION_SUCCESS_CHANNEL,
          eventName: EVENT.CREATED,
          data: transaction
        })
      );
      // const redirectUrl = `/payment/success?transactionId=${transaction._id?.toString().slice(16, 24)}`;
      // redirectUrl && await this.socketUserService.emitToUsers(transaction.sourceId, 'payment_status_callback', { redirectUrl });
      return true;
    }
    // const redirectUrl = '/user/payment-history';
    // redirectUrl && await this.socketUserService.emitToUsers(transaction.sourceId, 'payment_status_callback', { redirectUrl });
    return false;
  }

  public async paypalPaymentWebhook(payload: Record<string, any>) {
    // eslint-disable-next-line
    const { resource } = payload;
    // eslint-disable-next-line camelcase
    const paymentId = resource?.id;
    if (!paymentId) {
      throw new HttpException('Missing paymentId', 404);
    }
    const transaction = await this.PaymentTransactionModel.findOne({ paymentToken: paymentId });
    if (!transaction) throw new HttpException('Transaction was not found', 404);

    switch (resource.status) {
      case 'CREATED':
        transaction.status = PAYMENT_PAYPAL_STATUS.CREATED;
        break;
      case 'FAILED':
        transaction.status = PAYMENT_PAYPAL_STATUS.FAIL;
        break;
      case 'APPROVED':
        transaction.status = PAYMENT_PAYPAL_STATUS.APPROVED;
        break;
      case 'COMPLETED':
        if (transaction.status !== PAYMENT_STATUS.SUCCESS) {
          transaction.status = PAYMENT_STATUS.SUCCESS;
          // await this.queueEventService.publish(
          //   new QueueEvent({
          //     channel: TRANSACTION_SUCCESS_CHANNEL,
          //     eventName: EVENT.CREATED,
          //     data: transaction
          //   })
          // );
        }
        break;
      default: break;
    }
    transaction.paymentResponseInfo = payload;
    transaction.updatedAt = new Date();
    await transaction.save();
    return { success: true };
  }

  public async paypalSubscriptionWebhook(payload: Record<string, any>) {
    const { resource } = payload;
    if (!resource.id) return { success: false };
    

    const subscription = await this.subscriptionService.findBySubscriptionId(resource.id);
    if (!subscription || !subscription.transactionId) return { success: false };

    const transaction = await this.PaymentTransactionModel.findById(subscription.transactionId);
    if (!transaction) return { ok: false };

    switch (resource.status) {
      case 'CANCELLED':
        transaction.status = PAYMENT_STATUS.CANCELLED;
        break;
      case 'ACTIVE':
        transaction.status = PAYMENT_STATUS.SUCCESS;
        break;
      default: break;
    }
    // transaction.paymentResponseInfo = payload;
    transaction.updatedAt = new Date();
    await transaction.save();
    return { success: true };
  }
  

  public async subscribePerformer(
    order: OrderModel,
    paymentGateway = 'ccbill'
  ) {
    if (paymentGateway === 'ccbill') {
      const {
        flexformId,
        subAccountNumber,
        salt
      } = await this._getCCBillSettings();

      const transaction = await this.PaymentTransactionModel.create({
        paymentGateway,
        orderId: order._id,
        source: order.buyerSource,
        sourceId: order.buyerId,
        type: order.type,
        totalPrice: order.totalPrice,
        products: [],
        status: PAYMENT_STATUS.PENDING
      });      

      return this.ccbillService.subscription({
        salt,
        flexformId,
        subAccountNumber,
        price: parseFloat(order.totalPrice.toFixed(2)),
        transactionId: transaction._id,
        subscriptionType: order.type
      });
    }

    if (paymentGateway === 'paypal') {
      const transaction = await this.PaymentTransactionModel.create({
        paymentGateway,
        orderId: order._id,
        source: order.buyerSource,
        sourceId: order.buyerId,
        type: order.type,
        totalPrice: order.totalPrice,
        products: [],
        status: PAYMENT_STATUS.PENDING
      });
      
      
      const performer = await this.performerService.findById(order.sellerId);
      if (!performer) throw new EntityNotFoundException();
      const subscriptionPlan = await this.paypalService.createSubscriptionPlan(transaction, performer);

      // transaction.paymentToken = subscriptionPlan.plan_id;
      // await transaction.save();
      return {
        id: subscriptionPlan.plan_id,
        transactionId: transaction._id
      };
    }
    throw new MissingConfigPaymentException();
  }

  public async subscribeAdmin(
    order: OrderModel,
    paymentGateway = 'paypal'
  ) {
    // if (paymentGateway === 'ccbill') {
    //   const {
    //     flexformId,
    //     subAccountNumber,
    //     salt
    //   } = await this._getCCBillSettings();

    //   const transaction = await this.PaymentTransactionModel.create({
    //     paymentGateway,
    //     orderId: order._id,
    //     source: order.buyerSource,
    //     sourceId: order.buyerId,
    //     type: order.type,
    //     totalPrice: order.totalPrice,
    //     products: [],
    //     status: PAYMENT_STATUS.PENDING
    //   });      

    //   return this.ccbillService.subscription({
    //     salt,
    //     flexformId,
    //     subAccountNumber,
    //     price: parseFloat(order.totalPrice.toFixed(2)),
    //     transactionId: transaction._id,
    //     subscriptionType: order.type
    //   });
    // }

    if (paymentGateway === 'paypal') {
      const transaction = await this.PaymentTransactionModel.create({
        paymentGateway,
        orderId: order._id,
        source: order.buyerSource,
        sourceId: order.buyerId,
        type: order.type,
        totalPrice: order.totalPrice,
        products: [],
        status: PAYMENT_STATUS.PENDING
      });
      
      
      // const performer = await this.performerService.findById(order.sellerId);
      // if (!performer) throw new EntityNotFoundException();
      const subscriptionPlan = await this.paypalService.createSystemSubscriptionPlan(transaction);

      // transaction.paymentToken = subscriptionPlan.plan_id;
      // await transaction.save();
      return {
        id: subscriptionPlan.plan_id,
        transactionId: transaction._id
      };
    }
    throw new MissingConfigPaymentException();
  }

}
