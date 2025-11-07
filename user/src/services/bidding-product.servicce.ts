import { APIRequest } from './api-request';

export class BiddingProductService extends APIRequest {
  create(payload: any) {
    return this.post('/bidding-product', payload);
  }

  getMaxPrice(bidId: string) {
    return this.get(`/bidding-product/${encodeURI(bidId)}/max`);
  }

  searchBidding(query?: { [key: string]: any }) {
    return this.get(this.buildUrl('/bidding-product/search', query));
  }
}

export const biddingProductService = new BiddingProductService();
