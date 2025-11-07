import { ObjectId } from 'mongodb';
import { pick } from 'lodash';

export class BiddingGalleryDto {
  _id?: ObjectId;

  objectId?: ObjectId;

  objectInfo?: any;

  objectType?: string;

  price: number;

  performerId?: ObjectId;

  createdBy?: string | ObjectId;

  creator?: any;

  status?: string;

  createdAt?: Date;

  updatedAt?: Date;

  minBidIncrement?: number;

  constructor(data?: Partial<BiddingGalleryDto>) {
    Object.assign(
      this,
      pick(data, [
        '_id',
        'objectId',
        'objectInfo',
        'objectType',
        'price',
        'performerId',
        'createdBy',
        'creator',
        'status',
        'createdAt',
        'updatedAt',
        'minBidIncrement'
      ])
    );
  }
}
