import { APIRequest } from './api-request';

export class BiddingVideoService extends APIRequest {
  create(payload: any) {
    return this.post('/bidding-video', payload);
  }

  getMaxPrice(bidId: string) {
    return this.get(`/bidding-video/${encodeURI(bidId)}/max`);
  }

  checkExistBid(targetId: string) {
    return this.get(`/bidding-video/${encodeURI(targetId)}/check-exist-bid`);
  }

  searchBidding(query?: { [key: string]: any }) {
    return this.get(this.buildUrl('/bidding-video/search', query));
  }
}
export const biddingVideoService = new BiddingVideoService();
