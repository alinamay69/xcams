import { APIRequest } from './api-request';

class SnapchatSubscriptionService extends APIRequest {
  search(query?: { [key: string]: any }) {
    return this.get(this.buildUrl('/admin/snapchat-subscriptions/search', query));
  }
}
export const snapchatSubscriptionService = new SnapchatSubscriptionService();
