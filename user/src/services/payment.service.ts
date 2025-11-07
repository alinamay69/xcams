import { APIRequest } from './api-request';

export class PaymentService extends APIRequest {
  subscribe(payload: any) {
    return this.post('/payment/subscribe/performers', payload);
  }

  subscribeSnapchat(payload: any) {
    return this.post('/payment/subscribe/snapchat', payload);
  }

  applyCoupon(code: any) {
    return this.post(`/coupons/${code}/apply-coupon`);
  }

  cancelSubscription(id: string) {
    return this.post(`/subscriptions/cancel/${encodeURIComponent(id)}`);
  }

  cancelSnapchatSubscription(id: string) {
    return this.post(`/snapchat-subscriptions/cancel/${encodeURIComponent(id)}`);
  }

  cancelSystemSubscription(id: string) {
    return this.post(`/subscriptions/cancel/performer/${encodeURIComponent(id)}`);
  }
}

export const paymentService = new PaymentService();
