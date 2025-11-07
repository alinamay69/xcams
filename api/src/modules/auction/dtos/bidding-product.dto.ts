import { ObjectId } from 'mongodb';
import { pick } from 'lodash';

export class BiddingProductDto {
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

  constructor(data?: Partial<BiddingProductDto>) {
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
        'updatedAt'
      ])
    );
  }
}
