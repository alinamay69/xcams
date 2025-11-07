import { APIRequest } from './api-request';

export class GiftService extends APIRequest {
  search(query?: { key: string, value: string }) {
    return this.get(this.buildUrl('/gift', query as any));
  }

  create(payload: any) {
    return this.post('/gift', payload);
  }

  delete(giftId: string) {
    return this.del(`/gift/${giftId}`);
  }

  deleteByIdInArchive(giftId: string) {
    return this.del(`/gift/archive/${giftId}`);
  }

  sendGift(giftId: string) {
    return this.post(`/gift${giftId}`);
  }

  getGiftUploadUrl() {
    const baseApiEndpoint = this.getBaseApiEndpoint();
    return `${baseApiEndpoint}/gift/upload`;
  }

  // Service for user
  userSearch(performerId: string) {
    return this.get(this.buildUrl(`/gift/performer/${performerId}`));
  }
}

export const giftService = new GiftService();
