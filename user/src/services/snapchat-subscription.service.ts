import { APIRequest } from './api-request';

class SnapchatSubscriptionService extends APIRequest {
  search(query?: { [key: string]: any }) {
    return this.get(this.buildUrl('/snapchat-subscriptions/performer/search', query));
  }

  userSearch(query?: { [key: string]: any }) {
    return this.get(this.buildUrl('/snapchat-subscriptions/user/search', query));
  }

  resendSnapchatId(id: string) {
    return this.post(`/snapchat-subscriptions/users/resend/${encodeURIComponent(id)}`);
  }

  cancelSnapchatSubscription(id: string) {
    return this.post(`/snapchat-subscriptions/cancel/${encodeURIComponent(id)}`);
  }
}
export const snapchatSubscriptionService = new SnapchatSubscriptionService();
