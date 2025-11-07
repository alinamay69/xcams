/* eslint-disable camelcase */
import { HttpException, Inject, Injectable } from '@nestjs/common';
import { SettingService } from 'src/modules/settings';

import * as paypal from '@paypal/checkout-server-sdk';
import { SETTING_KEYS } from 'src/modules/settings/constants';
import axios from 'axios';
import { EntityNotFoundException } from 'src/kernel';
import { PerformerDto } from 'src/modules/performer/dtos';
import { Model } from 'mongoose';
import { SubscriptionModel } from 'src/modules/subscription/models/subscription.model';
import { PaymentTransactionModel } from '../models';
import { MissingConfigPaymentException } from '../exceptions';
import { SUBSCRIPTION_PLAN_MODEL_PROVIDER } from '../providers';
import { SubscriptionPlanModel } from '../models/subscription-plan.model';
import { PAYMENT_TYPE } from '../constants';


@Injectable()
export class PaypalService {
  constructor(
    private readonly settingService: SettingService,
    @Inject(SUBSCRIPTION_PLAN_MODEL_PROVIDER)
    private readonly subscriptionPlanModel: Model<SubscriptionPlanModel>
  ) {}

  private async getClient() {
    const [enabled, sandbox, restClientId, restClientSecret] = await Promise.all([
      this.settingService.getKeyValue(SETTING_KEYS.PAYPAL_ENABLED),
      this.settingService.getKeyValue(SETTING_KEYS.PAYPAL_SANDBOX),
      this.settingService.getKeyValue(SETTING_KEYS.PAYPAL_REST_CLIENT_ID),
      this.settingService.getKeyValue(SETTING_KEYS.PAYPAL_REST_CLIENT_SECRET)
    ]);

    if (!enabled) throw new Error('Paypal is not supported!');

    // This sample uses SandboxEnvironment. In production, use LiveEnvironment
    const environment = sandbox ?
      new paypal.core.SandboxEnvironment(restClientId, restClientSecret) :
      new paypal.core.LiveEnvironment(restClientId, restClientSecret);
    return new paypal.core.PayPalHttpClient(environment);
  }

  public async singlePurchase(amount: number, options?: {
    items: [{
      name: string;
      description?: string;
      quantity: number;
    }],
    referenceId?: string;
    description?: string;
  }) {
    const client = await this.getClient();
    const [currency, returnUrl, cancelUrl, ipnUrl] = await Promise.all([
      this.settingService.getKeyValue(SETTING_KEYS.PAYPAL_CURRENCY),
      this.settingService.getKeyValue(SETTING_KEYS.PAYPAL_RETURN_URL),
      this.settingService.getKeyValue(SETTING_KEYS.PAYPAL_CANCEL_URL),
      this.settingService.getKeyValue(SETTING_KEYS.PAYPAL_IPN_URL)
    ]);
    const request = new paypal.orders.OrdersCreateRequest();

    request.requestBody({
      intent: 'CAPTURE',
      application_context: {
        return_url: returnUrl,
        cancel_url: cancelUrl,
        notify_url: ipnUrl
      },
      purchase_units: [{
        amount: {
          currency_code: currency || 'USD',
          value: amount.toFixed(2)
        },
        reference_id: options?.referenceId,
        description: options?.description
      }],
      items: options.items || []
    });
    /**
     * {
      "id": "4VW45368HJ294683Y",
      "links": [
          {
              "href": "https://api.sandbox.paypal.com/v2/checkout/orders/4VW45368HJ294683Y",
              "method": "GET",
              "rel": "self"
          },
          {
              "href": "https://www.sandbox.paypal.com/checkoutnow?token=4VW45368HJ294683Y",
              "method": "GET",
              "rel": "approve"
          },
          {
              "href": "https://api.sandbox.paypal.com/v2/checkout/orders/4VW45368HJ294683Y",
              "method": "PATCH",
              "rel": "update"
          },
          {
              "href": "https://api.sandbox.paypal.com/v2/checkout/orders/4VW45368HJ294683Y/capture",
              "method": "POST",
              "rel": "capture"
          }
      ],
      "status": "CREATED"
    }
     */
    const response = await client.execute(request);
    return {
      id: response.result.id,
      paymentUrl: response.result.links.find(link => link.rel === 'approve').href
    };
  }

  public async getOrderDetails(orderId) {
    const client = await this.getClient();
    const request = new paypal.orders.OrdersGetRequest(orderId);
    const resp = await client.execute(request)
    return resp.result;
  }

  public async captureOrder(orderId) {
    const client = await this.getClient();
    const request = new paypal.orders.OrdersCaptureRequest(orderId);
    request.requestBody({});
    // Call API with your client and get a response for your call
    /**
     * {
     *      "id": "96J43722461654618",
     *      status: 'COMPLETED
     * }
     * The possible status values are:
      CREATED. The order was created with the specified context.
      SAVED. The order was saved and persisted. The order status continues to be in progress until a capture is made with final_capture = true for all purchase units within the order.
      APPROVED. The customer approved the payment through the PayPal wallet or another form of guest or unbranded payment. For example, a card, bank account, or so on.
      VOIDED. All purchase units in the order are voided.
      COMPLETED. The payment was authorized or the authorized payment was captured for the order.
      PAYER_ACTION_REQUIRED. The order requires an action from the payer (e.g. 3DS authentication). Redirect the payer to the "rel":"payer-action" HATEOAS link returned as part of the response prior to authorizing or capturing the order.
     */
    const resp = await client.execute(request);
    return resp.result;
  }

  public async isCompletedOrder(orderId) {
    const resp = await this.captureOrder(orderId);
    const status = resp.result.status.toUpperCase();
    return ['COMPLETED'].includes(status);
  }

  public isCompletedOrderByStatus(status) {
    const newStatus = status.toUpperCase();
    return ['APPROVED', 'COMPLETED'].includes(newStatus);
  }

  public async captureSubscription(subscriptionId: string) {
    const { url } = await this.getCredentials();
    const accessToken = await this.getAccessToken();

    try {
      const resp = await axios.get(
        `${url}/v1/billing/subscriptions/${subscriptionId}`,
        {
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${accessToken}`
          }
        }
      );
      // const successTransaction = (resp?.data?.transactions || []).find((t) => t.status === 'COMPLETED');
      // if (!successTransaction) {
      //   return {
      //     success: false
      //   };
      // }
      return {
        success: resp.data.status === 'ACTIVE'
      };
    } catch (e) {
      throw new HttpException((e?.response?.data?.details[0] && e?.response?.data?.details[0]?.description) || 'Paypal - Error capture order', 400);
    }
  }

  private async getCredentials() {
    const sandboxMode = SettingService.getValueByKey(SETTING_KEYS.PAYPAL_SANDBOX);
    const clientIdKey = SettingService.getValueByKey(SETTING_KEYS.PAYPAL_REST_CLIENT_ID);
    const secretKey = SettingService.getValueByKey(SETTING_KEYS.PAYPAL_REST_CLIENT_SECRET);
    const currency = SettingService.getValueByKey(SETTING_KEYS.PAYPAL_CURRENCY);

    if (!clientIdKey || !secretKey) {
      throw new MissingConfigPaymentException();
    }
    const url = sandboxMode ? 'https://api-m.sandbox.paypal.com' : 'https://api-m.paypal.com';
    return {
      // merchantAccount,
      clientIdKey,
      secretKey,
      url,
      currency
    };
  }

  private async getAccessToken() {
    const {
      url, clientIdKey, secretKey
    } = await this.getCredentials();
    try {
      const resp = await axios.post(
        `${url}/v1/oauth2/token`,
        'grant_type=client_credentials',
        {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded'
          },
          auth: {
            username: clientIdKey,
            password: secretKey
          }
        }
      );
      return resp?.data?.access_token;
    } catch (e) {
      throw new HttpException('Error Paypal payment', 400);
    }
  }

   public async subscribe({ transaction }: { transaction: PaymentTransactionModel }) {
    const { url, currency } = await this.getCredentials();
    const accessToken = await this.getAccessToken();

    // const currency = await SettingService.getValueByKey(SETTING_KEYS.PAYPAL_SANDBOX_MODE);

    const payload = {
      intent: 'CAPTURE',
      purchase_units: [
        {
          amount: {
            currency_code: currency,
            value: transaction.totalPrice.toFixed(2)
          },
          reference_id: transaction._id?.toString(),
          description: `Top up wallet for $${transaction.totalPrice.toFixed(2)}`
        }
      ],
      application_context: {
        return_url: `${process.env.USER_URL}/payment/approved`,
        cancel_url: `${process.env.USER_URL}/payment/cancel`
      }
    };
    try {
      const resp = await axios.post(
        `${url}/v2/checkout/orders`,
        payload,
        {
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${accessToken}`
          }
        }
      );
      return resp.data;
    } catch (e) {
      throw new HttpException((e?.response?.data?.details[0] && e?.response?.data?.details[0]?.description) || 'Paypal - Error create order', 400);
    }
  }

  public async createSubscriptionPlan(transaction: PaymentTransactionModel, performer: any) {
    // const { url } = await this.getCredentials();
    // const accessToken = await this.getAccessToken();
    const plan = await this.getPlan(transaction, performer);
    if (!plan || !plan?.planId) throw new EntityNotFoundException();

    // const payload = {
    //   plan_id: plan?.planId,
    //   application_context: {
    //     return_url: `${process.env.USER_URL}/payment/approved`,
    //     cancel_url: `${process.env.USER_URL}/payment/cancel`,
    //     user_action: 'SUBSCRIBE_NOW'
    //   }
    // };
    // try {
    //   const resp = await axios.post(
    //     `${url}/v1/billing/subscriptions`,
    //     payload,
    //     {
    //       headers: {
    //         'Content-Type': 'application/json',
    //         Authorization: `Bearer ${accessToken}`
    //       }
    //     }
    //   );
    //   return { ...resp.data, plan_id: plan.planId };
    // } catch (e) {
    //   throw new HttpException((e?.response?.data?.details[0] && e?.response?.data?.details[0]?.description) || 'Error Paypal payment', 400);
    // }
    return { plan_id: plan.planId };
  }

  private async getPlan(transaction: PaymentTransactionModel, performer: PerformerDto) {
    const { url, currency } = await this.getCredentials();
    const accessToken = await this.getAccessToken();
    // const currency = await SettingService.getValueByKey(SETTING_KEYS.PAYPAL_SANDBOX_MODE);
    const subscriptionPlan = await this.subscriptionPlanModel.findOne({
      source: 'performer',
      sourceId: performer._id,
      amount: transaction.totalPrice,
      productType: transaction.type
    }).lean();
    if (subscriptionPlan) {
      try {
        const resp = await axios.get(
          `${url}/v1/billing/plans/${subscriptionPlan.planId}`,
          {
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${accessToken}`
            }
          }
        );
        if (resp.data.status === 'ACTIVE') {
          return subscriptionPlan;
        }
      } catch {
        await this.subscriptionPlanModel.deleteOne({
          source: 'performer',
          sourceId: performer._id,
          paymentGateway: 'paypal',
          productType: transaction.type
        });
      }
    }

    // eslint-disable-next-line no-nested-ternary
    const name = ([PAYMENT_TYPE.DIAMOND_MONTHLY_SUBSCRIPTION, PAYMENT_TYPE.PLATINUM_MONTHLY_SUBSCRIPTION, PAYMENT_TYPE.MONTHLY_SUBSCRIPTION].includes(transaction.type)) ? 'Monthly subscription' : 'Yearly subscription';
    // eslint-disable-next-line no-nested-ternary
    const description = ([PAYMENT_TYPE.DIAMOND_MONTHLY_SUBSCRIPTION, PAYMENT_TYPE.PLATINUM_MONTHLY_SUBSCRIPTION, PAYMENT_TYPE.MONTHLY_SUBSCRIPTION].includes(transaction.type)) ? `Monthly subscription ${performer?.name || performer?.username}` : `Yearly subscription ${performer?.name || performer?.username}`;
    // eslint-disable-next-line no-nested-ternary
    const interval_count = ([PAYMENT_TYPE.DIAMOND_MONTHLY_SUBSCRIPTION, PAYMENT_TYPE.PLATINUM_MONTHLY_SUBSCRIPTION, PAYMENT_TYPE.MONTHLY_SUBSCRIPTION].includes(transaction.type)) ? 30 : 365;

    const headers = {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${accessToken}`
    };
    const catalogPayload = {
      name,
      description,
      type: 'SERVICE' // PHYSICAL. Physical goods.DIGITAL. Digital goods. SERVICE. A service. For example, technical support.
    };
    try {
      const catalog = await axios.post(
        `${url}/v1/catalogs/products`,
        catalogPayload,
        {
          headers
        }
      );
      const planPayload = {
        product_id: catalog?.data?.id,
        name,
        description,
        status: 'ACTIVE',
        billing_cycles: [
          {
            pricing_scheme: {
              fixed_price: {
                value: transaction.totalPrice.toFixed(2),
                currency_code: currency
              }
            },
            frequency: {
              interval_unit: 'DAY',
              interval_count
            },
            tenure_type: 'REGULAR',
            sequence: 1,
            total_cycles: 0
          }
        ],
        payment_preferences: {
          auto_bill_outstanding: true,
          setup_fee_failure_action: 'CONTINUE',
          payment_failure_threshold: 5
        }
      };
      const plan = await axios.post(
        `${url}/v1/billing/plans`,
        planPayload,
        {
          headers
        }
      );
      const resp = await this.subscriptionPlanModel.create({
        source: 'performer',
        sourceId: performer._id,
        description,
        paymentGateway: 'paypal',
        amount: transaction.totalPrice,
        productType: transaction.type,
        planId: plan?.data?.id,
        productId: catalog?.data?.id,
        createdAt: new Date(),
        updatedAt: new Date()
      });
      return resp;
    } catch (e) {
      throw new HttpException('Error create subscription plan', 400);
    }
  }

  public async cancelSubscriptionPlan(subscription: SubscriptionModel) {
    const { url } = await this.getCredentials();
    const accessToken = await this.getAccessToken();
    const payload = {
      reason: 'Not satisfied with the service'
    };
    try {
      const resp = await axios.post(
        `${url}/v1/billing/subscriptions/${subscription.subscriptionId}/cancel`,
        payload,
        {
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${accessToken}`
          }
        }
      );
      return resp?.data;
    } catch (e) {
      throw new HttpException((e?.response?.data?.details[0] && e?.response?.data?.details[0]?.description) || 'Error cancel subscription', 400);
    }
  }

  public async createSystemSubscriptionPlan(transaction: PaymentTransactionModel) {
    const plan = await this.getSystemPlan(transaction);
    if (!plan || !plan?.planId) throw new EntityNotFoundException();
    return { plan_id: plan.planId };
  }

  private async getSystemPlan(transaction: PaymentTransactionModel) {
    const { url, currency } = await this.getCredentials();
    const accessToken = await this.getAccessToken();
    // const currency = await SettingService.getValueByKey(SETTING_KEYS.PAYPAL_SANDBOX_MODE);
    const subscriptionPlan = await this.subscriptionPlanModel.findOne({
      source: 'system',
      sourceId: transaction.orderId,
      amount: transaction.totalPrice,
      productType: transaction.type
    }).lean();
    if (subscriptionPlan) {
      try {
        const resp = await axios.get(
          `${url}/v1/billing/plans/${subscriptionPlan.planId}`,
          {
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${accessToken}`
            }
          }
        );
        if (resp.data.status === 'ACTIVE') {
          return subscriptionPlan;
        }
      } catch {
        await this.subscriptionPlanModel.deleteOne({
          source: 'system',
          sourceId: transaction.orderId,
          paymentGateway: 'paypal',
          productType: transaction.type
        });
      }
    }

    // eslint-disable-next-line no-nested-ternary
    const name = ([PAYMENT_TYPE.MONTHLY_SUBSCRIPTION].includes(transaction.type)) ? 'Monthly subscription' : 'Yearly subscription';
    // eslint-disable-next-line no-nested-ternary
    const description = ([PAYMENT_TYPE.MONTHLY_SUBSCRIPTION].includes(transaction.type)) ? `Monthly subscription admin` : `Yearly subscription admin`;
    // eslint-disable-next-line no-nested-ternary
    const interval_count = ([PAYMENT_TYPE.MONTHLY_SUBSCRIPTION].includes(transaction.type)) ? 30 : 365;

    const headers = {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${accessToken}`
    };
    const catalogPayload = {
      name,
      description,
      type: 'SERVICE' // PHYSICAL. Physical goods.DIGITAL. Digital goods. SERVICE. A service. For example, technical support.
    };
    try {
      const catalog = await axios.post(
        `${url}/v1/catalogs/products`,
        catalogPayload,
        {
          headers
        }
      );
      const planPayload = {
        product_id: catalog?.data?.id,
        name,
        description,
        status: 'ACTIVE',
        billing_cycles: [
          {
            pricing_scheme: {
              fixed_price: {
                value: transaction.totalPrice.toFixed(2),
                currency_code: currency
              }
            },
            frequency: {
              interval_unit: 'DAY',
              interval_count
            },
            tenure_type: 'REGULAR',
            sequence: 1,
            total_cycles: 0
          }
        ],
        payment_preferences: {
          auto_bill_outstanding: true,
          setup_fee_failure_action: 'CONTINUE',
          payment_failure_threshold: 5
        }
      };
      const plan = await axios.post(
        `${url}/v1/billing/plans`,
        planPayload,
        {
          headers
        }
      );
      const resp = await this.subscriptionPlanModel.create({
        source: 'system',
        sourceId: transaction.orderId,
        description,
        paymentGateway: 'paypal',
        amount: transaction.totalPrice,
        productType: transaction.type,
        planId: plan?.data?.id,
        productId: catalog?.data?.id,
        createdAt: new Date(),
        updatedAt: new Date()
      });
      return resp;
    } catch (e) {
      throw new HttpException('Error create subscription plan', 400);
    }
  }
}
