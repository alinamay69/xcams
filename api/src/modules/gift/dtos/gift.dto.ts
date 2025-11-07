import { pick } from 'lodash';
import { ObjectId } from 'mongoose';

export class GiftDto {
  _id?: ObjectId;
  performerId?: ObjectId;
  giftImageUrl?: string;
  giftImageId?: string;
  name?: string;
  price?: string;
  createAt?: Date;
  updatedAt?: Date

  constructor(data?: Partial<GiftDto>) {
    Object.assign(
      this,
      pick(data, [
        '_id',
        'performerId',
        'giftImageUrl',
        'giftImageId',
        'name',
        'price',
        'createAt',
        'updatedAt'
      ])
    )
  }
}