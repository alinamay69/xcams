import { APIRequest } from './api-request';

export class BiddingGalleryService extends APIRequest {
  create(payload: any) {
    return this.post('/bidding-gallery', payload);
  }

  getMaxPrice(bidId: string) {
    return this.get(`/bidding-gallery/${encodeURI(bidId)}/max`);
  }

  checkExistBid(targetId: string) {
    return this.get(`/bidding-gallery/${encodeURI(targetId)}/check-exist-bid`);
  }

  searchBidding(query?: { [key: string]: any }) {
    return this.get(this.buildUrl('/bidding-gallery/search', query));
  }
}

export const biddingGalleryService = new BiddingGalleryService();
